import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  UploadCloud, 
  FileText, 
  Image as ImageIcon, 
  Trash2, 
  Calendar, 
  AlertCircle,
  Paperclip,
  CheckCircle,
  Sparkles
} from 'lucide-react';
import { DesignRequest, UserProfile } from '../types';
import { validateFile, MAX_FILE_SIZE, ALLOWED_EXTENSIONS } from '../lib/supabase';

interface RequestModalProps {
  isOpen: boolean;
  currentUser: UserProfile;
  editingRequest?: DesignRequest | null;
  onClose: () => void;
  onSubmit: (data: {
    judul: string;
    deskripsi: string;
    tanggal_acara: string;
    deadline: string;
    newFiles: Array<{ name: string; url: string; size?: number; type?: string }>;
    removedFileIds?: string[];
  }) => Promise<void>;
}

export const RequestModal: React.FC<RequestModalProps> = ({
  isOpen,
  currentUser,
  editingRequest,
  onClose,
  onSubmit,
}) => {
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [tanggalAcara, setTanggalAcara] = useState('');
  const [deadline, setDeadline] = useState('');
  
  // Attached files
  const [newFiles, setNewFiles] = useState<Array<{ name: string; url: string; size?: number; type?: string; rawFile?: File }>>([]);
  const [existingFiles, setExistingFiles] = useState<Array<{ id: string; name: string; url: string; size?: number }>>([]);
  const [removedFileIds, setRemovedFileIds] = useState<string[]>([]);

  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingRequest) {
      setJudul(editingRequest.judul);
      setDeskripsi(editingRequest.deskripsi);
      setTanggalAcara(editingRequest.tanggal_acara);
      setDeadline(editingRequest.deadline);
      setExistingFiles(
        (editingRequest.files || []).map((f) => ({
          id: f.id,
          name: f.file_name,
          url: f.file_url,
          size: f.file_size,
        }))
      );
      setNewFiles([]);
      setRemovedFileIds([]);
    } else {
      // Default new request form
      setJudul('');
      setDeskripsi('');
      // Default dates (acara 14 days from now, deadline 7 days from now)
      const now = new Date();
      const in7Days = new Date(now.getTime() + 7 * 86400000).toISOString().split('T')[0];
      const in14Days = new Date(now.getTime() + 14 * 86400000).toISOString().split('T')[0];
      setDeadline(in7Days);
      setTanggalAcara(in14Days);
      setExistingFiles([]);
      setNewFiles([]);
      setRemovedFileIds([]);
    }
    setErrorMsg(null);
  }, [editingRequest, isOpen]);

  if (!isOpen) return null;

  const handleFileProcess = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);

    const added: Array<{ name: string; url: string; size?: number; type?: string; rawFile?: File }> = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const check = validateFile(file);
      if (!check.valid) {
        setErrorMsg(check.error || 'File tidak valid.');
        continue;
      }

      // Create preview object URL for immediate display
      const objectUrl = URL.createObjectURL(file);
      added.push({
        name: file.name,
        url: objectUrl,
        size: file.size,
        type: file.type,
        rawFile: file,
      });
    }

    setNewFiles((prev) => [...prev, ...added]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileProcess(e.dataTransfer.files);
  };

  const handleRemoveNewFile = (index: number) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveExistingFile = (fileId: string) => {
    setExistingFiles((prev) => prev.filter((f) => f.id !== fileId));
    setRemovedFileIds((prev) => [...prev, fileId]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim()) {
      setErrorMsg('Judul request desain wajib diisi.');
      return;
    }
    if (!deskripsi.trim()) {
      setErrorMsg('Deskripsi & petunjuk brief wajib diisi.');
      return;
    }
    if (!tanggalAcara) {
      setErrorMsg('Tanggal acara wajib ditentukan.');
      return;
    }
    if (!deadline) {
      setErrorMsg('Batas waktu / deadline wajib ditentukan.');
      return;
    }
    if (new Date(deadline) > new Date(tanggalAcara)) {
      setErrorMsg('Peringatan: Deadline pengerjaan sebaiknya sebelum tanggal acara berlangsung.');
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await onSubmit({
        judul,
        deskripsi,
        tanggal_acara: tanggalAcara,
        deadline,
        newFiles: newFiles.map((f) => ({
          name: f.name,
          url: f.url,
          size: f.size,
          type: f.type,
        })),
        removedFileIds,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal menyimpan request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="request-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {editingRequest ? 'Edit Request Desain' : 'Buat Request Desain Baru'}
            </h3>
            <p className="text-xs text-slate-500">
              Departemen: <span className="font-semibold text-slate-700">{currentUser.nama_departemen || currentUser.nama_lengkap}</span>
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

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Judul */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Judul Request & Jenis Desain <span className="text-rose-500">*</span>
            </label>
            <input
              id="input-request-judul"
              type="text"
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="misal: Poster & Carousel Instagram Seminar Nasional Kewirausahaan"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>

          {/* Tanggal Acara & Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal Acara / Kegiatan <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <input
                  id="input-tanggal-acara"
                  type="date"
                  required
                  value={tanggalAcara}
                  onChange={(e) => setTanggalAcara(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Deadline Hasil Desain <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Calendar className="w-4 h-4 text-blue-500" />
                </div>
                <input
                  id="input-deadline"
                  type="date"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Deskripsi Brief */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Deskripsi & Detail Brief <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="input-request-deskripsi"
              rows={4}
              required
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Tuliskan ukuran yang diinginkan (Feed IG 4:5, Story 9:16, Banner 3x1m), warna tema, teks/tulisan yang wajib dicantumkan, dan detail sponsor/logo..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>

          {/* File Upload Area */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Lampiran File Pendukung / Referensi / Logo (Opsional)
              </label>
              <span className="text-[11px] text-slate-500">Maks. 10MB per file</span>
            </div>

            {/* Drag & Drop Zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/50'
                  : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf,.psd,.ai,.eps,.zip,.rar,.docx,.svg"
                onChange={(e) => handleFileProcess(e.target.files)}
                className="hidden"
              />
              <div className="flex flex-col items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  Klik untuk unggah atau tarik file ke sini
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Format: PNG, JPG, PDF, PSD, AI, ZIP, DOCX
                </p>
              </div>
            </div>

            {/* List Attached Files */}
            {(existingFiles.length > 0 || newFiles.length > 0) && (
              <div className="mt-3 space-y-2">
                <p className="text-xs font-medium text-slate-600">File Terlampir:</p>
                
                {/* Existing Files */}
                {existingFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <Paperclip className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="font-medium text-slate-700 truncate">{file.name}</span>
                      {file.size && (
                        <span className="text-[10px] text-slate-400 shrink-0">
                          ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveExistingFile(file.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Hapus lampiran"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {/* New Added Files */}
                {newFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 bg-blue-50/60 border border-blue-200/80 rounded-xl text-xs animate-in fade-in"
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <CheckCircle className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="font-medium text-blue-950 truncate">{file.name}</span>
                      {file.size && (
                        <span className="text-[10px] text-blue-600 shrink-0">
                          ({(file.size / (1024 * 1024)).toFixed(2)} MB - Baru)
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveNewFile(idx)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Batal lampiran"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              id="btn-submit-request-form"
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Menyimpan...' : (editingRequest ? 'Simpan Perubahan' : 'Kirim Request Desain')}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
