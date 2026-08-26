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
  Tag,
  ArrowUpRight,
  Globe
} from 'lucide-react';
import { ArchiveTemplate, UserProfile } from '../types';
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
  const [uploadType, setUploadType] = useState<'file' | 'canva'>('file');
  const [canvaLink, setCanvaLink] = useState('');
  
  // Multiple files upload
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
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
    const fileArr = Array.from(files);
    
    // Validate each file
    for (const file of fileArr) {
      const check = validateFile(file);
      if (!check.valid) {
        setErrorMsg(check.error || 'File tidak valid.');
        return;
      }
    }

    setSelectedFiles(fileArr);
    setErrorMsg(null);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim()) {
      setErrorMsg('Judul template wajib diisi.');
      return;
    }

    if (uploadType === 'canva') {
      if (!canvaLink.trim()) {
        setErrorMsg('Link Canva wajib diisi.');
        return;
      }
      if (!canvaLink.toLowerCase().includes('canva.com')) {
        setErrorMsg('Harap masukkan URL Link Canva yang valid.');
        return;
      }
    } else {
      if (selectedFiles.length === 0) {
        setErrorMsg('Harap pilih minimal 1 file template master yang akan diunggah.');
        return;
      }
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      if (uploadType === 'canva') {
        await onUploadTemplate({
          judul: judul.trim(),
          kategori,
          file_name: 'Link_Template_Canva',
          file_url: canvaLink.trim(),
          file_size: 0,
          preview_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
        });
      } else {
        // Upload each file
        for (let i = 0; i < selectedFiles.length; i++) {
          const file = selectedFiles[i];
          const objUrl = URL.createObjectURL(file);
          
          // If there is more than 1 file, append the filename or a counter to the title
          const templateJudul = selectedFiles.length > 1 
            ? `${judul.trim()} (${file.name.split('.').shift()})` 
            : judul.trim();

          await onUploadTemplate({
            judul: templateJudul,
            kategori,
            file_name: file.name,
            file_url: objUrl,
            file_size: file.size,
            preview_url: file.type.startsWith('image/') 
              ? objUrl 
              : 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
          });
        }
      }

      setIsUploadModalOpen(false);
      setJudul('');
      setSelectedFiles([]);
      setCanvaLink('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mengunggah template.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownload = (template: ArchiveTemplate) => {
    onDownloadTemplate(template.id);
    if (template.file_url.toLowerCase().includes('canva.com') || template.file_name === 'Link_Template_Canva') {
      window.open(template.file_url, '_blank');
      return;
    }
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
          <h1 className="text-xl sm:text-2xl font-black tracking-tight">
            Arsip & Aset Visual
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

        {/* Search Bar */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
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
                    {template.file_name === 'Link_Template_Canva' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 border border-purple-200/50 font-bold text-[9px] uppercase tracking-wide">
                        Canva Template
                      </span>
                    ) : (
                      <>
                        <span>File: <code className="text-slate-700 font-mono">{template.file_name || 'Template.psd'}</code></span>
                        {template.file_size && template.file_size > 0 && (
                          <span>• {(template.file_size / (1024 * 1024)).toFixed(1)} MB</span>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    {template.file_name === 'Link_Template_Canva' ? 'Membuka link' : `Diunduh ${template.download_count || 0}x`}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleDownload(template)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
                  >
                    {template.file_name === 'Link_Template_Canva' ? (
                      <>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>Buka Canva</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </>
                    )}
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

              {/* Upload Type Switcher */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tipe Sumber Template <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setUploadType('file')}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all ${
                      uploadType === 'file'
                        ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    Upload File Master
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadType('canva')}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all ${
                      uploadType === 'canva'
                        ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    Kirim Link Canva
                  </button>
                </div>
              </div>

              {uploadType === 'file' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    File Master (PSD, AI, CDR, ZIP, PDF, PNG) - *Bisa pilih lebih dari 1 file* <span className="text-rose-500">*</span>
                  </label>
                  <div className="border-2 border-dashed border-slate-300 hover:border-blue-400 p-4 rounded-xl text-center cursor-pointer relative bg-slate-50">
                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.pdf,.psd,.ai,.eps,.zip,.rar"
                      onChange={(e) => handleFileSelect(e.target.files)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-1" />
                    <p className="text-[11px] text-slate-500">Klik atau seret file ke sini</p>
                    {selectedFiles.length > 0 && (
                      <div className="mt-2 text-xs font-semibold text-blue-600">
                        Terpilih {selectedFiles.length} file:
                        <ul className="text-[10px] text-slate-600 font-mono text-left max-h-24 overflow-y-auto mt-1 list-disc list-inside">
                          {selectedFiles.map((file, idx) => (
                            <li key={idx} className="truncate">{file.name}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Link Template Canva <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Globe className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={canvaLink}
                      onChange={(e) => setCanvaLink(e.target.value)}
                      placeholder="https://www.canva.com/design/DA..."
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}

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
