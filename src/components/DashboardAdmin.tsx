import React, { useState } from 'react';
import { 
  Search, 
  Calendar, 
  Clock, 
  Paperclip, 
  Building2, 
  User, 
  FileCheck, 
  ArrowRight, 
  Edit, 
  Trash2, 
  Eye, 
  Hourglass, 
  CheckCircle2, 
  Filter,
  Layers,
  ShieldCheck
} from 'lucide-react';
import { DesignRequest, UserProfile, RequestStatus } from '../types';

interface DashboardAdminProps {
  currentUser: UserProfile;
  requests: DesignRequest[];
  onApproveAndProcess: (requestId: string) => void;
  onOpenResultModal: (request: DesignRequest) => void;
  onDeleteResult: (requestId: string) => void;
  onOpenDetailModal: (request: DesignRequest) => void;
  onOpenDeleteModal: (request: DesignRequest) => void;
}

export const DashboardAdmin: React.FC<DashboardAdminProps> = ({
  currentUser,
  requests,
  onApproveAndProcess,
  onOpenResultModal,
  onDeleteResult,
  onOpenDetailModal,
  onOpenDeleteModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<RequestStatus | 'all'>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');

  // Distinct department names
  const departmentList = Array.from(
    new Set(requests.map(r => r.user_profile?.nama_departemen).filter(Boolean))
  ) as string[];

  // Stats
  const totalCount = requests.length;
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const diprosesCount = requests.filter(r => r.status === 'diproses').length;
  const selesaiCount = requests.filter(r => r.status === 'selesai').length;

  // Filter requests
  const filteredRequests = requests.filter((r) => {
    const matchStatus = selectedStatus === 'all' || r.status === selectedStatus;
    const matchDept = selectedDept === 'all' || r.user_profile?.nama_departemen === selectedDept;
    const matchSearch = r.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.deskripsi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.user_profile?.nama_departemen || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.user_profile?.nama_lengkap || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchDept && matchSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Admin Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-7 shadow-sm border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 bg-slate-800 px-3 py-1 rounded-md border border-slate-700">
            <ShieldCheck className="w-3.5 h-3.5" /> Panel Pengelola Kominfo
          </span>
          <h1 className="text-xl sm:text-2xl font-bold mt-2 tracking-tight">
            Manajemen Seluruh Request Desain
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
            Pantau antrean permintaan dari seluruh departemen organisasi, setujui pengerjaan, dan distribusikan hasil desain visual.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block bg-slate-800/80 px-4 py-2.5 rounded-xl border border-slate-700">
            <p className="text-xs text-slate-400">Total Pengajuan Masuk</p>
            <p className="text-2xl font-bold text-white">{totalCount} Request</p>
          </div>
        </div>
      </div>

      {/* Admin Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => { setSelectedStatus('all'); setSelectedDept('all'); }}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            selectedStatus === 'all' && selectedDept === 'all' ? 'bg-slate-900 text-white border-slate-800' : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <p className={`text-xs font-medium ${selectedStatus === 'all' && selectedDept === 'all' ? 'text-slate-400' : 'text-slate-500'}`}>Semua Pengajuan</p>
          <p className={`text-2xl font-bold mt-1 ${selectedStatus === 'all' && selectedDept === 'all' ? 'text-white' : 'text-slate-900'}`}>{totalCount}</p>
          <p className={`text-[11px] mt-1 ${selectedStatus === 'all' && selectedDept === 'all' ? 'text-slate-400' : 'text-slate-400'}`}>Lintas departemen</p>
        </div>

        <div 
          onClick={() => setSelectedStatus('pending')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            selectedStatus === 'pending' ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-200' : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-amber-700">Butuh Approval</p>
            <Hourglass className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-amber-900 mt-1">{pendingCount}</p>
          <p className="text-[11px] text-amber-600 mt-1">Perlu disetujui Kominfo</p>
        </div>

        <div 
          onClick={() => setSelectedStatus('diproses')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            selectedStatus === 'diproses' ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200' : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-blue-700">Dalam Pengerjaan</p>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-blue-900 mt-1">{diprosesCount}</p>
          <p className="text-[11px] text-blue-600 mt-1">Siapkan hasil desain</p>
        </div>

        <div 
          onClick={() => setSelectedStatus('selesai')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            selectedStatus === 'selesai' ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-200' : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-emerald-700">Telah Selesai</p>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-emerald-900 mt-1">{selesaiCount}</p>
          <p className="text-[11px] text-emerald-600 mt-1">Telah diunggah ke tray</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul, brief, atau nama dept..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>

        {/* Filter by Department dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Semua Departemen ({departmentList.length})</option>
            {departmentList.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          {/* Status Filters */}
          <div className="flex items-center gap-1 overflow-x-auto">
            {(['all', 'pending', 'diproses', 'selesai'] as const).map((status) => {
              const labels = {
                all: 'Semua',
                pending: 'Pending',
                diproses: 'Diproses',
                selesai: 'Selesai',
              };
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setSelectedStatus(status)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedStatus === status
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

      </div>

      {/* Requests Table / Cards */}
      {filteredRequests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
            <Filter className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Tidak ada data request ditemukan</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Coba sesuaikan kata kunci pencarian atau filter status dan departemen.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredRequests.map((req) => {
            const isPending = req.status === 'pending';
            const isDiproses = req.status === 'diproses';
            const isSelesai = req.status === 'selesai';

            return (
              <div
                key={req.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs transition-all ${
                  isPending ? 'border-amber-200 bg-amber-50/20' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  
                  {/* Info Header */}
                  <div className="flex-1">
                    
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {isPending && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
                          <Hourglass className="w-3 h-3" /> Butuh Disetujui
                        </span>
                      )}
                      {isDiproses && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                          Sedang Dikerjakan
                        </span>
                      )}
                      {isSelesai && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Hasil Diunggah
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                        <Building2 className="w-3 h-3 text-slate-500" />
                        {req.user_profile?.nama_departemen || 'Departemen'}
                      </span>

                      <span className="text-[11px] text-slate-500">
                        Oleh: {req.user_profile?.nama_lengkap}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 
                      onClick={() => onOpenDetailModal(req)}
                      className="text-base font-bold text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      {req.judul}
                    </h3>

                    {/* Description preview */}
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {req.deskripsi}
                    </p>

                    {/* Meta dates & files */}
                    <div className="flex items-center gap-4 mt-3 text-[11px] text-slate-500 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-600" /> Tanggal Acara: {req.tanggal_acara}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-blue-800 bg-blue-50 px-2 py-0.5 rounded">
                        <Clock className="w-3.5 h-3.5 text-blue-600" /> Deadline: {req.deadline}
                      </span>
                      {req.files && req.files.length > 0 && (
                        <span className="flex items-center gap-1 text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          <Paperclip className="w-3 h-3" /> {req.files.length} file referensi
                        </span>
                      )}
                      {req.result && (
                        <span className="flex items-center gap-1 text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                          <FileCheck className="w-3 h-3 text-emerald-600" /> Hasil: {req.result.tipe_hasil === 'file' ? 'File Upload' : req.result.tipe_hasil === 'link_drive' ? 'Google Drive' : 'Canva'}
                        </span>
                      )}
                    </div>

                  </div>

                  {/* Action Controls for Kominfo */}
                  <div className="flex items-center gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 justify-end flex-wrap">
                    
                    {/* View details */}
                    <button
                      type="button"
                      onClick={() => onOpenDetailModal(req)}
                      className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      <Eye className="w-4 h-4 text-slate-500" />
                      <span>Detail</span>
                    </button>

                    {/* If Pending: Setujui & Proses Button */}
                    {isPending && (
                      <button
                        type="button"
                        onClick={() => onApproveAndProcess(req.id)}
                        className="px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                      >
                        <span>Setujui & Proses</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Upload / Edit Result */}
                    {(isDiproses || isPending) && (
                      <button
                        type="button"
                        onClick={() => onOpenResultModal(req)}
                        className="px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                      >
                        <FileCheck className="w-4 h-4" />
                        <span>Upload Hasil</span>
                      </button>
                    )}

                    {/* If Selesai: Edit or delete result */}
                    {isSelesai && (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenResultModal(req)}
                          className="px-3 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors flex items-center gap-1"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Edit Hasil</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteResult(req.id)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                          title="Tarik / Hapus Hasil Desain"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}

                    {/* Delete Request if needed */}
                    <button
                      type="button"
                      onClick={() => onOpenDeleteModal(req)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                      title="Hapus Request"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
