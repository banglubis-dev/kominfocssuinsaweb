import React, { useState } from 'react';
import {
  Plus,
  Search,
  Calendar,
  Clock,
  Paperclip,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Hourglass,
  Edit,
  Trash2,
  Inbox,
  Filter,
  Eye
} from 'lucide-react';
import { DesignRequest, UserProfile, RequestStatus } from '../types';

interface DashboardDepartemenProps {
  currentUser: UserProfile;
  requests: DesignRequest[];
  onOpenCreateModal: () => void;
  onOpenEditModal: (request: DesignRequest) => void;
  onOpenDeleteModal: (request: DesignRequest) => void;
  onOpenDetailModal: (request: DesignRequest) => void;
  onNavigateToTray: () => void;
}

export const DashboardDepartemen: React.FC<DashboardDepartemenProps> = ({
  currentUser,
  requests,
  onOpenCreateModal,
  onOpenEditModal,
  onOpenDeleteModal,
  onOpenDetailModal,
  onNavigateToTray,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<RequestStatus | 'all'>('all');

  // Stats
  const totalCount = requests.length;
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const diprosesCount = requests.filter(r => r.status === 'diproses').length;
  const selesaiCount = requests.filter(r => r.status === 'selesai').length;
  const unreadCount = requests.filter(r => r.status === 'selesai' && !r.is_seen_by_dept).length;

  // Filter requests
  const filteredRequests = requests.filter((r) => {
    const matchStatus = selectedStatus === 'all' || r.status === selectedStatus;
    const matchSearch = r.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.deskripsi.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">

      {/* Welcome & Action Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200/60">
            {currentUser.nama_departemen || 'Panel Departemen'}
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2 tracking-tight">
            Permintaan Desain Visual
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Ajukan kebutuhan desain materi publikasi, poster, spanduk, atau feed kegiatan ke Tim Kominfo.
          </p>
        </div>

        <button
          id="btn-create-request-main"
          type="button"
          onClick={onOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all shrink-0 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>Request Desain Baru</span>
        </button>
      </div>

      {/* Unread / Finished Designs Notification Banner */}
      {unreadCount > 0 && (
        <div className="p-4 bg-slate-900 rounded-2xl text-white border border-slate-800 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Ada {unreadCount} Desain Selesai Siap Diambil!
              </h4>
              <p className="text-xs text-slate-400">
                Kominfo telah menyelesaikan desain yang Anda ajukan. Kunjungi Tray Hasil untuk mengunduh.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onNavigateToTray}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-xs shrink-0 flex items-center gap-1.5"
          >
            <Inbox className="w-4 h-4" />
            <span>Buka Tray Hasil</span>
          </button>
        </div>
      )}

      {/* Quick Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div
          onClick={() => setSelectedStatus('all')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${selectedStatus === 'all' ? 'bg-slate-900 text-white border-slate-800' : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
        >
          <p className={`text-xs font-medium ${selectedStatus === 'all' ? 'text-slate-400' : 'text-slate-500'}`}>Total Request</p>
          <p className={`text-2xl font-bold mt-1 ${selectedStatus === 'all' ? 'text-white' : 'text-slate-900'}`}>{totalCount}</p>
          <p className={`text-[11px] mt-1 ${selectedStatus === 'all' ? 'text-slate-400' : 'text-slate-400'}`}>Seluruh pengajuan</p>
        </div>

        <div
          onClick={() => setSelectedStatus('pending')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${selectedStatus === 'pending' ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-200' : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-amber-700">Pending</p>
            <Hourglass className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-amber-900 mt-1">{pendingCount}</p>
          <p className="text-[11px] text-amber-600 mt-1">Dapat diedit / dihapus</p>
        </div>

        <div
          onClick={() => setSelectedStatus('diproses')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${selectedStatus === 'diproses' ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200' : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-blue-700">Diproses</p>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-blue-900 mt-1">{diprosesCount}</p>
          <p className="text-[11px] text-blue-600 mt-1">Dalam pengerjaan visual</p>
        </div>

        <div
          onClick={() => setSelectedStatus('selesai')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${selectedStatus === 'selesai' ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-200' : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-emerald-700">Selesai</p>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-emerald-900 mt-1">{selesaiCount}</p>
          <p className="text-[11px] text-emerald-600 mt-1">Siap diunduh di tray</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau brief request..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {(['all', 'pending', 'diproses', 'selesai'] as const).map((status) => {
            const labels = {
              all: 'Semua Status',
              pending: 'Pending',
              diproses: 'Diproses',
              selesai: 'Selesai',
            };
            return (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${selectedStatus === status
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                {labels[status]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Requests List */}
      {filteredRequests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 border border-blue-100">
            <Filter className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Tidak ada data request</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? 'Tidak ada request yang sesuai dengan kata kunci pencarian Anda.'
              : 'Departemen Anda belum memiliki request desain pada kategori ini. Silakan buat request baru.'}
          </p>
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Request Sekarang</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filteredRequests.map((req) => {
            const isPending = req.status === 'pending';
            const isDiproses = req.status === 'diproses';
            const isSelesai = req.status === 'selesai';

            return (
              <div
                key={req.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Left info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    {isPending && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        Menunggu Persetujuan
                      </span>
                    )}
                    {isDiproses && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                        Sedang Dikerjakan Kominfo
                      </span>
                    )}
                    {isSelesai && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Selesai Siap Ambil
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 font-mono">#{req.id}</span>
                  </div>

                  <h3
                    onClick={() => onOpenDetailModal(req)}
                    className="text-base font-bold text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                  >
                    {req.judul}
                  </h3>

                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {req.deskripsi}
                  </p>

                  <div className="flex items-center gap-4 mt-3 text-[11px] text-slate-500 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-blue-600" /> Acara: {req.tanggal_acara}
                    </span>
                    <span className="flex items-center gap-1 font-medium text-blue-700">
                      <Clock className="w-3.5 h-3.5" /> Deadline: {req.deadline}
                    </span>
                    {req.files && req.files.length > 0 && (
                      <span className="flex items-center gap-1 text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        <Paperclip className="w-3 h-3" /> {req.files.length} lampiran
                      </span>
                    )}
                  </div>
                </div>

                {/* Right Action buttons */}
                <div className="flex items-center gap-2 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 justify-end">

                  {/* View Details */}
                  <button
                    type="button"
                    onClick={() => onOpenDetailModal(req)}
                    className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors text-xs font-semibold flex items-center gap-1"
                    title="Lihat Detail & Brief"
                  >
                    <Eye className="w-4 h-4" />
                    <span className="hidden sm:inline">Detail</span>
                  </button>

                  {/* If Pending: Edit & Delete are ALLOWED */}
                  {isPending && (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenEditModal(req)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5 text-blue-600" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenDeleteModal(req)}
                        className="px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </>
                  )}

                  {/* If Selesai: Go to tray */}
                  {isSelesai && (
                    <button
                      type="button"
                      onClick={onNavigateToTray}
                      className="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                    >
                      <Inbox className="w-3.5 h-3.5" />
                      <span>Unduh Hasil</span>
                    </button>
                  )}

                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
