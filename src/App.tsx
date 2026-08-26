import React, { useState, useEffect, useCallback } from 'react';
import { supabaseService } from './lib/supabase';
import { UserProfile, DesignRequest, ArchiveTemplate, ResultType } from './types';
import { Navbar } from './components/Navbar';
import { LoginView } from './components/LoginView';
import { DashboardDepartemen } from './components/DashboardDepartemen';
import { DashboardAdmin } from './components/DashboardAdmin';
import { TrayHasilView } from './components/TrayHasilView';
import { ArsipView } from './components/ArsipView';
import { RequestModal } from './components/RequestModal';
import { ResultModal } from './components/ResultModal';
import { RequestDetailModal } from './components/RequestDetailModal';
import { ConfirmModal } from './components/ConfirmModal';
export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => supabaseService.getCurrentUser());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tray' | 'arsip'>('dashboard');
  
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const [requests, setRequests] = useState<DesignRequest[]>([]);
  const [templates, setTemplates] = useState<ArchiveTemplate[]>([]);

  // Modals state
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<DesignRequest | null>(null);

  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [resultTargetRequest, setResultTargetRequest] = useState<DesignRequest | null>(null);

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailTargetRequest, setDetailTargetRequest] = useState<DesignRequest | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTargetRequest, setDeleteTargetRequest] = useState<DesignRequest | null>(null);

  // Load requests and templates
  const loadData = useCallback(async () => {
    if (!currentUser) return;
    try {
      const [reqs, tmpls] = await Promise.all([
        supabaseService.getRequests(currentUser),
        supabaseService.getTemplates()
      ]);
      setRequests(reqs);
      setTemplates(tmpls);

      // Keep active detail modal updated if open
      if (detailTargetRequest) {
        const updatedTarget = reqs.find(r => r.id === detailTargetRequest.id);
        if (updatedTarget) setDetailTargetRequest(updatedTarget);
      }
    } catch (e) {
      console.error('Error loading data:', e);
    }
  }, [currentUser, detailTargetRequest?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Calculate unread finished designs for department
  const unreadFinishedCount = currentUser?.role === 'departemen'
    ? requests.filter(r => r.status === 'selesai' && !r.is_seen_by_dept).length
    : 0;

  // Handlers
  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    supabaseService.signOut();
    setCurrentUser(null);
    setRequests([]);
    setTemplates([]);
  };

  // Create / Update Request
  const handleSaveRequest = async (data: {
    judul: string;
    deskripsi: string;
    tanggal_acara: string;
    deadline: string;
    newFiles: Array<{ name: string; url: string; size?: number; type?: string }>;
    removedFileIds?: string[];
  }) => {
    if (!currentUser) return;

    if (editingRequest) {
      await supabaseService.updateRequest(
        currentUser,
        editingRequest.id,
        {
          judul: data.judul,
          deskripsi: data.deskripsi,
          tanggal_acara: data.tanggal_acara,
          deadline: data.deadline,
        },
        data.newFiles,
        data.removedFileIds
      );
    } else {
      await supabaseService.createRequest(
        currentUser,
        {
          judul: data.judul,
          deskripsi: data.deskripsi,
          tanggal_acara: data.tanggal_acara,
          deadline: data.deadline,
        },
        data.newFiles
      );
    }
    setEditingRequest(null);
    await loadData();
  };

  // Delete Request
  const handleConfirmDeleteRequest = async () => {
    if (!currentUser || !deleteTargetRequest) return;
    await supabaseService.deleteRequest(currentUser, deleteTargetRequest.id);
    setIsDeleteModalOpen(false);
    setDeleteTargetRequest(null);
    setIsDetailModalOpen(false);
    await loadData();
  };

  // Admin: Approve & Process
  const handleApproveAndProcess = async (requestId: string) => {
    if (!currentUser) return;
    await supabaseService.updateRequestStatus(
      currentUser,
      requestId,
      'diproses',
      'Permintaan disetujui, sedang diproses oleh Tim Visual Kominfo.'
    );
    await loadData();
  };

  // Admin: Submit Result
  const handleSubmitResult = async (data: {
    tipe_hasil: ResultType;
    file_url?: string;
    file_name?: string;
    file_size?: number;
    link_url?: string;
    catatan?: string;
  }) => {
    if (!currentUser || !resultTargetRequest) return;
    await supabaseService.submitResult(currentUser, resultTargetRequest.id, data);
    setResultTargetRequest(null);
    setIsResultModalOpen(false);
    await loadData();
  };

  // Admin: Delete Result
  const handleDeleteResult = async (requestId: string) => {
    if (!currentUser) return;
    if (window.confirm('Tarik / hapus hasil desain ini? Status akan kembali ke "Diproses".')) {
      await supabaseService.deleteResult(currentUser, requestId);
      await loadData();
    }
  };

  // Mark as seen
  const handleMarkAsSeen = async (requestId: string) => {
    if (!currentUser || currentUser.role !== 'departemen') return;
    await supabaseService.markResultAsSeen(currentUser, requestId);
    await loadData();
  };

  // Template Handlers
  const handleUploadTemplate = async (data: {
    judul: string;
    kategori: string;
    file_name: string;
    file_url: string;
    file_size?: number;
    preview_url?: string;
  }) => {
    if (!currentUser) return;
    await supabaseService.uploadTemplate(currentUser, data);
    await loadData();
  };

  const handleDeleteTemplate = async (templateId: string) => {
    if (!currentUser) return;
    if (window.confirm('Hapus template ini dari arsip?')) {
      await supabaseService.deleteTemplate(currentUser, templateId);
      await loadData();
    }
  };

  const handleDownloadTemplate = async (templateId: string) => {
    await supabaseService.incrementTemplateDownload(templateId);
    await loadData();
  };

  // If user is not logged in, render Login View
  if (!currentUser) {
    return (
      <LoginView
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  const isAdmin = currentUser.role === 'admin_kominfo';

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans antialiased">
      
      {/* Top Navigation */}
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
        unreadFinishedCount={unreadFinishedCount}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main App Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* Tab 1: Dashboard */}
        {activeTab === 'dashboard' && (
          <>
            {isAdmin ? (
              <DashboardAdmin
                currentUser={currentUser}
                requests={requests}
                onApproveAndProcess={handleApproveAndProcess}
                onOpenResultModal={(req) => {
                  setResultTargetRequest(req);
                  setIsResultModalOpen(true);
                }}
                onDeleteResult={handleDeleteResult}
                onOpenDetailModal={(req) => {
                  setDetailTargetRequest(req);
                  setIsDetailModalOpen(true);
                }}
                onOpenDeleteModal={(req) => {
                  setDeleteTargetRequest(req);
                  setIsDeleteModalOpen(true);
                }}
              />
            ) : (
              <DashboardDepartemen
                currentUser={currentUser}
                requests={requests}
                onOpenCreateModal={() => {
                  setEditingRequest(null);
                  setIsRequestModalOpen(true);
                }}
                onOpenEditModal={(req) => {
                  setEditingRequest(req);
                  setIsRequestModalOpen(true);
                }}
                onOpenDeleteModal={(req) => {
                  setDeleteTargetRequest(req);
                  setIsDeleteModalOpen(true);
                }}
                onOpenDetailModal={(req) => {
                  setDetailTargetRequest(req);
                  setIsDetailModalOpen(true);
                }}
                onNavigateToTray={() => setActiveTab('tray')}
              />
            )}
          </>
        )}

        {/* Tab 2: Tray Hasil */}
        {activeTab === 'tray' && (
          <TrayHasilView
            currentUser={currentUser}
            requests={requests}
            onMarkAsSeen={handleMarkAsSeen}
            onOpenDetailModal={(req) => {
              setDetailTargetRequest(req);
              setIsDetailModalOpen(true);
            }}
          />
        )}

        {/* Tab 3: Arsip Templates */}
        {activeTab === 'arsip' && (
          <ArsipView
            currentUser={currentUser}
            templates={templates}
            onUploadTemplate={handleUploadTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onDownloadTemplate={handleDownloadTemplate}
          />
        )}

      </main>

      {/* Footer info */}
      <footer className="border-t border-slate-200 bg-white py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Sistem Request Desain Organisasi</span>
            <span>•</span>
            <span>Kominfo ↔ Departemen</span>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {/* 1. Request Create / Edit Modal */}
      <RequestModal
        isOpen={isRequestModalOpen}
        currentUser={currentUser}
        editingRequest={editingRequest}
        onClose={() => {
          setIsRequestModalOpen(false);
          setEditingRequest(null);
        }}
        onSubmit={handleSaveRequest}
      />

      {/* 2. Admin Result Upload Modal */}
      <ResultModal
        isOpen={isResultModalOpen}
        request={resultTargetRequest}
        onClose={() => {
          setIsResultModalOpen(false);
          setResultTargetRequest(null);
        }}
        onSubmit={handleSubmitResult}
      />

      {/* 3. Detail Request Modal */}
      <RequestDetailModal
        isOpen={isDetailModalOpen}
        request={detailTargetRequest}
        currentUser={currentUser}
        onClose={() => {
          setIsDetailModalOpen(false);
          setDetailTargetRequest(null);
        }}
        onEditRequest={(req) => {
          setIsDetailModalOpen(false);
          setEditingRequest(req);
          setIsRequestModalOpen(true);
        }}
        onDeleteRequest={(req) => {
          setIsDetailModalOpen(false);
          setDeleteTargetRequest(req);
          setIsDeleteModalOpen(true);
        }}
        onApproveAndProcess={handleApproveAndProcess}
        onOpenResultModal={(req) => {
          setIsDetailModalOpen(false);
          setResultTargetRequest(req);
          setIsResultModalOpen(true);
        }}
        onDeleteResult={handleDeleteResult}
      />

      {/* 4. Confirm Delete Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Hapus Request Desain"
        message={`Apakah Anda yakin ingin menghapus request "${deleteTargetRequest?.judul}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus Request"
        onConfirm={handleConfirmDeleteRequest}
        onCancel={() => {
          setIsDeleteModalOpen(false);
          setDeleteTargetRequest(null);
        }}
      />

      {/* Supabase SQL & Connection Setup Modal Removed */}

    </div>
  );
}
