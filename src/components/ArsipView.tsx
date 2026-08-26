import React, { useState } from 'react';
import {
  FolderArchive,
  Download,
  Plus,
  Trash2,
  Search,
  Sparkles,
  FileText,
  ImageIcon,
  Check,
  X,
  UploadCloud,
  AlertCircle,
  Tag
} from 'lucide-react';
import { ArchiveTemplate, UserProfile, TemplateCategory } from '../types';
import { validateFile } from '../lib/supabase';

interface ArsipViewProps {
  currentUser: UserProfile;
  templates: ArchiveTemplate[];
  onUploadTemplate: (data: {
    judul: string;
    kategori: string;
    file_name: string;
    file_url: string;
    file_size?: number;
    preview_url?: string;
  }) => Promise<void>;
  onDeleteTemplate: (templateId: string) => Promise<void>;
  onDownloadTemplate: (templateId: string) => void;
}

const CATEGORIES = [
  'Semua Kategori',
  'Instagram Post',
  'Instagram Story',
  'Banner / Spanduk',
  'Sertifikat',
  'ID Card / Co-Card',
  'Twibbon',
  'Lainnya',
];

export const ArsipView: React.FC<ArsipViewProps> = ({
  currentUser,
  templates,
  onUploadTemplate,
  onDeleteTemplate,
  onDownloadTemplate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('Semua Kategori');
  const [searchQuery, setSearchQuery] = useState('');

  // Upload modal state (Admin Kominfo)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState<string>('Instagram Post');
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileSize, setFileSize] = useState<number | undefined>(undefined);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAdmin = currentUser.role === 'admin_kominfo';

  const filteredTemplates = templates.filter((t) => {
    const matchCat = selectedCategory === 'Semua Kategori' || t.kategori === selectedCategory;
    const matchSearch = t.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.kategori.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const check = validateFile(file);
    if (!check.valid) {
      setErrorMsg(check.error || 'File tidak valid.');
      return;
    }

    const objUrl = URL.createObjectURL(file);
    setFileName(file.name);
    setFileUrl(objUrl);
    setFileSize(file.size);
    if (file.type.startsWith('image/')) {
      setPreviewUrl(objUrl);
    }
    setErrorMsg(null);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim()) {
      setErrorMsg('Judul template wajib diisi.');
      return;
    }
    if (!fileName) {
      setErrorMsg('Harap pilih file template master yang akan diunggah.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await onUploadTemplate({
        judul,
        kategori,
        file_name: fileName,
        file_url: fileUrl,
        file_size: fileSize,
        preview_url: previewUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      });
      setIsUploadModalOpen(false);
      setJudul('');
      setFileName('');
      setFileUrl('');
      setFileSize(undefined);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mengunggah template.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownload = (template: ArchiveTemplate) => {
    onDownloadTemplate(template.id);
    const a = document.createElement('a');
    a.href = template.file_url;
    a.download = template.file_name || `${template.judul}.zip`;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-7 shadow-sm border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-blue-500/20 text-xs font-semibold text-blue-400 border border-blue-500/30 mb-2">
            <FolderArchive className="w-3.5 h-3.5" />
            <span>Pustaka Template Desain Siap Pakai</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Halaman Arsip & Template Kominfo
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
            Kumpulan template materi publikasi, sertifikat, dan feed resmi yang dapat langsung diunduh dan digunakan oleh perwakilan departemen.
          </p>
        </div>

        {isAdmin && (
          <button
            id="btn-upload-template-modal"
            type="button"
            onClick={() => {
              setIsUploadModalOpen(true);
              setErrorMsg(null);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Template Baru</span>
          </button>
        )}
      </div>

      {/* Filter Categories & Search */}
      <div className="space-y-3">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari template atau format..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>
          <p className="text-xs text-slate-500 hidden sm:block">
            {filteredTemplates.length} template ditemukan
          </p>
        </div>
      </div>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
            <FolderArchive className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Template Tidak Ditemukan</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Tidak ada template dalam kategori ini. Silakan coba kategori lain atau cari dengan kata kunci berbeda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between group"
            >
              {/* Thumbnail / Graphic Preview */}
              <div className="h-44 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                {template.preview_url ? (
                  <img
                    src={template.preview_url}
                    alt={template.judul}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <ImageIcon className="w-12 h-12 text-slate-300" />
                )}

                {/* Category Badge over image */}
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-900/90 text-white backdrop-blur-xs shadow-xs">
                    {template.kategori}
                  </span>
                </div>

                {/* Admin Delete button */}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onDeleteTemplate(template.id)}
                    className="absolute top-3 right-3 p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-sm transition-colors"
                    title="Hapus template dari arsip"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {template.judul}
                  </h3>
                  <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-500">
                    <span>File: <code className="text-slate-700 font-mono">{template.file_name || 'Template.psd'}</code></span>
                    {template.file_size && (
                      <span>• {(template.file_size / (1024 * 1024)).toFixed(1)} MB</span>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Diunduh {template.download_count || 0}x
                  </span>

                  <button
                    type="button"
                    onClick={() => handleDownload(template)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Upload Template Modal (Admin Only) */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden animate-in fade-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-base font-bold text-slate-900">Upload Template Desain Baru</h3>
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Judul Template <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="misal: Template Twibbon Transparan Wisuda 2026"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Kategori Template <span className="text-rose-500">*</span>
                </label>
                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {CATEGORIES.filter(c => c !== 'Semua Kategori').map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  File Master (PSD, AI, CDR, ZIP, PDF, PNG) <span className="text-rose-500">*</span>
                </label>
                <div className="border-2 border-dashed border-slate-300 hover:border-blue-400 p-4 rounded-xl text-center cursor-pointer">
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf,.psd,.ai,.eps,.zip,.rar"
                    onChange={(e) => handleFileSelect(e.target.files)}
                    className="w-full text-xs text-slate-500"
                  />
                  {fileName && (
                    <p className="mt-2 text-xs font-semibold text-blue-600">Terpilih: {fileName}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs"
                >
                  {isSubmitting ? 'Mengunggah...' : 'Simpan Template'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
