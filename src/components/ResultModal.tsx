import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  UploadCloud, 
  Link as LinkIcon, 
  FileCheck, 
  ExternalLink, 
  AlertCircle,
  FolderOpen,
  Sparkles,
  Info
} from 'lucide-react';
import { DesignRequest, ResultType } from '../types';
import { validateFile } from '../lib/supabase';

interface ResultModalProps {
  isOpen: boolean;
  request: DesignRequest | null;
  onClose: () => void;
  onSubmit: (data: {
    tipe_hasil: ResultType;
    file_url?: string;
    file_name?: string;
    file_size?: number;
    link_url?: string;
    catatan?: string;
  }) => Promise<void>;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  isOpen,
  request,
  onClose,
  onSubmit,
}) => {
  const [tipeHasil, setTipeHasil] = useState<ResultType>('file');
  const [fileUrl, setFileUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState<number | undefined>(undefined);
  const [linkUrl, setLinkUrl] = useState('');
  const [catatan, setCatatan] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (request && request.result) {
      setTipeHasil(request.result.tipe_hasil);
      setFileUrl(request.result.file_url || '');
      setFileName(request.result.file_name || '');
      setFileSize(request.result.file_size);
      setLinkUrl(request.result.link_url || '');
      setCatatan(request.result.catatan || '');
    } else {
      setTipeHasil('file');
      setFileUrl('');
      setFileName('');
      setFileSize(undefined);
      setLinkUrl('');
      setCatatan('');
    }
    setErrorMsg(null);
  }, [request, isOpen]);

  if (!isOpen || !request) return null;

  const handleFileProcess = (files: FileList | null) => {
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
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (tipeHasil === 'file' && !fileName) {
      setErrorMsg('Harap pilih file hasil desain untuk diunggah.');
      return;
    }

    if (tipeHasil !== 'file' && !linkUrl.trim()) {
      setErrorMsg('Harap masukkan tautan link (Google Drive / Canva).');
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({
        tipe_hasil: tipeHasil,
        file_url: tipeHasil === 'file' ? fileUrl : undefined,
        file_name: tipeHasil === 'file' ? fileName : undefined,
        file_size: tipeHasil === 'file' ? fileSize : undefined,
        link_url: tipeHasil !== 'file' ? linkUrl.trim() : undefined,
        catatan: catatan.trim(),
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menyimpan hasil desain.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="result-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-md bg-emerald-100 text-emerald-700">
                <FileCheck className="w-4 h-4" />
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {request.result ? 'Edit Hasil Desain' : 'Upload Hasil Desain Kominfo'}
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Untuk: <span className="font-semibold text-slate-700">{request.judul}</span> ({request.user_profile?.nama_departemen || 'Departemen'})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Tipe Hasil Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Pilih Metode Distribusi Hasil:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTipeHasil('file')}
                className={`p-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                  tipeHasil === 'file'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload File</span>
              </button>

              <button
                type="button"
                onClick={() => setTipeHasil('link_drive')}
                className={`p-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                  tipeHasil === 'link_drive'
                    ? 'border-blue-600 bg-blue-50 text-blue-900 font-semibold shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <FolderOpen className="w-4 h-4" />
                <span>Google Drive</span>
              </button>

              <button
                type="button"
                onClick={() => setTipeHasil('link_canva')}
                className={`p-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                  tipeHasil === 'link_canva'
                    ? 'border-cyan-600 bg-cyan-50 text-cyan-900 font-semibold shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Link Canva</span>
              </button>
            </div>
          </div>

          {/* File Upload Zone */}
          {tipeHasil === 'file' ? (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  File Desain Final (JPG, PNG, PDF, PSD, AI, ZIP)
                </label>
                <span className="text-[11px] text-slate-500">Maks. 10MB</span>
              </div>

              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFileProcess(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-emerald-500 bg-emerald-50/50'
                    : 'border-slate-300 hover:border-emerald-400 hover:bg-slate-50/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,.psd,.ai,.eps,.zip,.rar"
                  onChange={(e) => handleFileProcess(e.target.files)}
                  className="hidden"
                />
                
                {fileName ? (
                  <div className="flex items-center justify-center gap-2 text-emerald-700">
                    <FileCheck className="w-5 h-5 text-emerald-600" />
                    <span className="text-xs font-semibold">{fileName}</span>
                    {fileSize && (
                      <span className="text-[10px] text-emerald-600">
                        ({(fileSize / (1024 * 1024)).toFixed(2)} MB)
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-700">
                      Klik untuk pilih file final atau drag ke sini
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Departemen dapat langsung mengunduh dari Tray Hasil
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {tipeHasil === 'link_drive' ? 'Tautan Folder / File Google Drive' : 'Tautan Proyek Canva (View / Edit)'} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <LinkIcon className="w-4 h-4" />
                </div>
                <input
                  id="input-result-link"
                  type="url"
                  required
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder={tipeHasil === 'link_drive' ? 'https://drive.google.com/drive/folders/...' : 'https://www.canva.com/design/...'}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Pastikan hak akses tautan sudah dibuka ("Anyone with the link can view/download").
              </p>
            </div>
          )}

          {/* Catatan Kominfo */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Catatan & Panduan untuk Departemen (Opsional)
            </label>
            <textarea
              id="input-result-notes"
              rows={3}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="misal: Sudah disediakan format JPG untuk IG Feed dan PDF High-Res untuk cetak. Jika butuh revisi kecil, hubungi Kominfo maks. 2 hari sebelum acara."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>

          {/* Notice info */}
          <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200 flex items-start gap-2 text-xs text-emerald-900">
            <Info className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            <span>
              Menyimpan hasil ini akan otomatis mengubah status request menjadi <strong>Selesai</strong> dan memberi notifikasi badge pada Tray Hasil Departemen.
            </span>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              id="btn-submit-result-form"
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Mengunggah...' : (request.result ? 'Perbarui Hasil' : 'Kirim Hasil Desain')}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
