import React, { useState } from 'react';
import { 
  Inbox, 
  Download, 
  ExternalLink, 
  FolderOpen, 
  Sparkles, 
  FileCheck, 
  Calendar, 
  Clock, 
  Search, 
  Check, 
  Info,
  Building2,
  Filter
} from 'lucide-react';
import { DesignRequest, UserProfile } from '../types';

interface TrayHasilViewProps {
  currentUser: UserProfile;
  requests: DesignRequest[];
  onMarkAsSeen: (requestId: string) => void;
  onOpenDetailModal: (request: DesignRequest) => void;
}

export const TrayHasilView: React.FC<TrayHasilViewProps> = ({
  currentUser,
  requests,
  onMarkAsSeen,
  onOpenDetailModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const isAdmin = currentUser.role === 'admin_kominfo';

  // Only finished requests with result
  const completedRequests = requests.filter(r => r.status === 'selesai' && !!r.result);

  const filteredRequests = completedRequests.filter((r) => {
    const matchSearch = r.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.result?.catatan || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.user_profile?.nama_departemen || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchSearch;
  });

  const handleDownload = (fileUrl: string, fileName: string, requestId: string) => {
    onMarkAsSeen(requestId);
    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = fileName;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleOpenLink = (linkUrl: string, requestId: string) => {
    onMarkAsSeen(requestId);
    window.open(linkUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-7 shadow-sm border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-500/20 text-xs font-semibold text-emerald-400 border border-emerald-500/30 mb-2">
            <Inbox className="w-3.5 h-3.5" />
            <span>Pusat Pengambilan Hasil Visual</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Tray Hasil Desain
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
            Unduh langsung file master atau akses tautan Canva/Google Drive dari tim Kominfo yang telah selesai dikerjakan.
          </p>
        </div>

        <div className="text-right hidden sm:block bg-slate-800/80 px-4 py-2.5 rounded-xl border border-slate-700">
          <p className="text-xs text-slate-400">Total Desain Tersedia</p>
          <p className="text-2xl font-bold text-white">{completedRequests.length} File</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari hasil desain atau catatan..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>
        <p className="text-xs text-slate-500 hidden sm:block">
          Menampilkan {filteredRequests.length} dari {completedRequests.length} hasil
        </p>
      </div>

      {/* Grid of Results */}
      {filteredRequests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
            <Inbox className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Tray Hasil Masih Kosong</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? 'Tidak ada hasil desain yang cocok dengan pencarian Anda.'
              : 'Belum ada request desain yang selesai dikerjakan oleh tim Kominfo. Hasil yang selesai akan otomatis muncul di sini.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRequests.map((req) => {
            const res = req.result!;
            const isFile = res.tipe_hasil === 'file';
            const isDrive = res.tipe_hasil === 'link_drive';
            const isCanva = res.tipe_hasil === 'link_canva';
            const isNew = !req.is_seen_by_dept && !isAdmin;

            return (
              <div
                key={req.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs transition-all flex flex-col justify-between relative ${
                  isNew ? 'border-emerald-500 ring-2 ring-emerald-100' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* New Badge */}
                {isNew && (
                  <div className="absolute top-4 right-4 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                    Baru Selesai!
                  </div>
                )}

                <div>
                  
                  {/* Category Pill */}
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    {isFile && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                        <FileCheck className="w-3.5 h-3.5 text-emerald-600" /> File Arsip Siap Unduh
                      </span>
                    )}
                    {isDrive && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
                        <FolderOpen className="w-3.5 h-3.5 text-blue-600" /> Google Drive Link
                      </span>
                    )}
                    {isCanva && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-cyan-100 text-cyan-800 border border-cyan-200 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-600" /> Canva Link
                      </span>
                    )}

                    {isAdmin && (
                      <span className="text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {req.user_profile?.nama_departemen}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 
                    onClick={() => {
                      onMarkAsSeen(req.id);
                      onOpenDetailModal(req);
                    }}
                    className="text-base font-bold text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                  >
                    {req.judul}
                  </h3>

                  {/* Description / Event info */}
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-blue-600" /> Tgl Acara: {req.tanggal_acara}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" /> Selesai: {new Date(res.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>

                  {/* Designer Notes */}
                  {res.catatan && (
                    <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 leading-relaxed">
                      <div className="flex items-center gap-1 font-semibold text-slate-800 text-[11px] mb-0.5">
                        <Info className="w-3.5 h-3.5 text-blue-600" /> Catatan Tim Kominfo:
                      </div>
                      <p>{res.catatan}</p>
                    </div>
                  )}

                </div>

                {/* Bottom Action Buttons */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onMarkAsSeen(req.id);
                      onOpenDetailModal(req);
                    }}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    Lihat Brief Lengkap
                  </button>

                  {isFile ? (
                    <button
                      type="button"
                      onClick={() => handleDownload(res.file_url || '', res.file_name || 'Desain_Final.png', req.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download File ({res.file_name || 'Desain'})</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenLink(res.link_url || '#', req.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-all"
                    >
                      {isDrive ? <FolderOpen className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                      <span>Buka di {isDrive ? 'Google Drive' : 'Canva'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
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
