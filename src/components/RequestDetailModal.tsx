import React from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  Building2, 
  User, 
  Paperclip, 
  ExternalLink, 
  Download, 
  FileCheck, 
  History, 
  Sparkles,
  FolderOpen,
  ArrowRight,
  Edit,
  Trash2
} from 'lucide-react';
import { DesignRequest, UserProfile, Role } from '../types';

interface RequestDetailModalProps {
  isOpen: boolean;
  request: DesignRequest | null;
  currentUser: UserProfile;
  onClose: () => void;
  onEditRequest?: (request: DesignRequest) => void;
  onDeleteRequest?: (request: DesignRequest) => void;
  onApproveAndProcess?: (requestId: string) => void;
  onOpenResultModal?: (request: DesignRequest) => void;
  onDeleteResult?: (requestId: string) => void;
}

export const RequestDetailModal: React.FC<RequestDetailModalProps> = ({
  isOpen,
  request,
  currentUser,
  onClose,
  onEditRequest,
  onDeleteRequest,
  onApproveAndProcess,
  onOpenResultModal,
  onDeleteResult,
}) => {
  if (!isOpen || !request) return null;

  const isAdmin = currentUser.role === 'admin_kominfo';
  const isOwner = request.user_id === currentUser.id;
  const isPending = request.status === 'pending';
  const isDiproses = request.status === 'diproses';
  const isSelesai = request.status === 'selesai';

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            Pending / Menunggu
          </span>
        );
      case 'diproses':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            Sedang Diproses Kominfo
          </span>
        );
      case 'selesai':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Selesai & Siap Diambil
          </span>
        );
      default:
        return null;
    }
  };

  const handleSimulatedDownload = (fileUrl: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = fileName;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div id="request-detail-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
              {getStatusBadge(request.status)}
              <span className="text-xs text-slate-400 font-mono">ID: {request.id}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
              {request.judul}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Metadata Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" /> Departemen
              </div>
              <p className="text-xs font-semibold text-slate-800 mt-1 truncate">
                {request.user_profile?.nama_departemen || 'Departemen'}
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" /> Pemohon
              </div>
              <p className="text-xs font-semibold text-slate-800 mt-1 truncate">
                {request.user_profile?.nama_lengkap || 'Staff'}
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-600" /> Tgl Acara
              </div>
              <p className="text-xs font-semibold text-slate-800 mt-1">
                {new Date(request.tanggal_acara).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>

            <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100">
              <div className="text-[11px] text-blue-700 font-medium flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-600" /> Deadline
              </div>
              <p className="text-xs font-bold text-blue-900 mt-1">
                {new Date(request.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Deskripsi & Brief Desain
            </h4>
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
              {request.deskripsi}
            </div>
          </div>

          {/* Attached Files from Department */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Lampiran Referensi dari Departemen ({request.files?.length || 0})</span>
            </h4>
            {request.files && request.files.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {request.files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-blue-300 transition-all text-xs"
                  >
                    <div className="flex items-center gap-2.5 truncate pr-2">
                      <div className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
                        <Paperclip className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-semibold text-slate-800 truncate">{file.file_name}</p>
                        {file.file_size && (
                          <p className="text-[10px] text-slate-400">
                            {(file.file_size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSimulatedDownload(file.file_url, file.file_name)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg shrink-0 transition-colors"
                      title="Unduh file lampiran"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Tidak ada file pendukung yang dilampirkan.</p>
            )}
          </div>

          {/* Result Section (If Finished) */}
          {request.result && (
            <div className="p-5 bg-emerald-50/70 border border-emerald-200 rounded-2xl">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-600 text-white">
                    <FileCheck className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-950">
                      Hasil Pengerjaan Tim Kominfo
                    </h4>
                    <p className="text-[11px] text-emerald-700">
                      Tersedia dalam format: {request.result.tipe_hasil === 'file' ? 'File Arsip Unduhan' : request.result.tipe_hasil === 'link_drive' ? 'Google Drive' : 'Canva'}
                    </p>
                  </div>
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenResultModal?.(request)}
                      className="px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 rounded-lg transition-colors"
                    >
                      Edit Hasil
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteResult?.(request.id)}
                      className="px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>

              {/* Notes from Kominfo */}
              {request.result.catatan && (
                <div className="mb-4 p-3 bg-white border border-emerald-200 rounded-xl text-xs text-emerald-900 leading-relaxed">
                  <span className="font-semibold block mb-1">Catatan Kominfo:</span>
                  {request.result.catatan}
                </div>
              )}

              {/* Action Button for Result */}
              {request.result.tipe_hasil === 'file' ? (
                <button
                  type="button"
                  onClick={() => handleSimulatedDownload(request.result!.file_url || '', request.result!.file_name || 'Desain_Final.png')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Download File Hasil ({request.result.file_name})</span>
                </button>
              ) : (
                <a
                  href={request.result.link_url || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-all"
                >
                  {request.result.tipe_hasil === 'link_drive' ? <FolderOpen className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                  <span>Buka Link Hasil ({request.result.tipe_hasil === 'link_drive' ? 'Google Drive' : 'Canva'})</span>
                  <ExternalLink className="w-3.5 h-3.5 ml-1" />
                </a>
              )}
            </div>
          )}

          {/* Timeline & Status Change Logs */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <History className="w-4 h-4 text-slate-400" />
              <span>Riwayat & Log Status</span>
            </h4>
            
            <div className="border-l-2 border-slate-200 ml-3 space-y-4 pl-4">
              {(request.logs || []).map((log, idx) => (
                <div key={log.id || idx} className="relative group">
                  <div className="absolute -left-[23px] top-1.5 w-3 h-3 rounded-full bg-blue-600 border-2 border-white" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800">
                      {log.to_status === 'pending' ? 'Pengajuan Baru (Pending)' : log.to_status === 'diproses' ? 'Disetujui & Diproses' : 'Selesai Dikerjakan'}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(log.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Oleh: <span className="font-medium text-slate-700">{log.changed_by_name}</span> ({log.changed_by_role === 'admin_kominfo' ? 'Kominfo' : 'Departemen'})
                  </p>
                  {log.catatan && (
                    <p className="text-[11px] text-slate-500 mt-1 italic bg-slate-50 p-1.5 rounded-md border border-slate-100 inline-block">
                      "{log.catatan}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50">
          <div>
            {/* Department Actions for Pending Request */}
            {isOwner && isPending && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEditRequest?.(request)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors shadow-xs"
                >
                  <Edit className="w-3.5 h-3.5 text-blue-600" />
                  <span>Edit Request</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRequest?.(request)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Request</span>
                </button>
              </div>
            )}
          </div>

          {/* Admin Workflow Action Buttons */}
          <div className="flex items-center gap-2">
            {isAdmin && isPending && (
              <button
                type="button"
                onClick={() => onApproveAndProcess?.(request.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
              >
                <span>Setujui & Proses</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {isAdmin && (isDiproses || isPending) && (
              <button
                type="button"
                onClick={() => onOpenResultModal?.(request)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors"
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Upload Hasil Desain</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-200/80 hover:bg-slate-300 rounded-xl transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
