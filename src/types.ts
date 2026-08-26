export type Role = 'departemen' | 'admin_kominfo';

export type RequestStatus = 'pending' | 'diproses' | 'selesai';

export type ResultType = 'file' | 'link_drive' | 'link_canva';

export type TemplateCategory = 
  | 'Instagram Post'
  | 'Instagram Story'
  | 'Banner / Spanduk'
  | 'Sertifikat'
  | 'ID Card / Co-Card'
  | 'Twibbon'
  | 'Lainnya';

export interface UserProfile {
  id: string;
  username: string;
  nama_lengkap: string;
  role: Role;
  nama_departemen?: string | null;
  created_at?: string;
}

export interface RequestFile {
  id: string;
  request_id: string;
  file_url: string;
  file_name: string;
  file_size?: number;
  file_type?: string;
  uploaded_at: string;
}

export interface DesignResult {
  id: string;
  request_id: string;
  tipe_hasil: ResultType;
  file_url?: string | null;
  file_name?: string | null;
  file_size?: number;
  link_url?: string | null;
  catatan?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface StatusLog {
  id: string;
  request_id: string;
  from_status: RequestStatus | 'created';
  to_status: RequestStatus;
  changed_by_name: string;
  changed_by_role: Role;
  catatan?: string;
  created_at: string;
}

export interface DesignRequest {
  id: string;
  user_id: string;
  user_profile?: UserProfile;
  judul: string;
  deskripsi: string;
  tanggal_acara: string;
  deadline: string;
  status: RequestStatus;
  is_seen_by_dept?: boolean;
  created_at: string;
  updated_at: string;
  files?: RequestFile[];
  result?: DesignResult | null;
  logs?: StatusLog[];
}

export interface ArchiveTemplate {
  id: string;
  judul: string;
  kategori: string;
  file_url: string;
  file_name?: string;
  preview_url?: string;
  file_size?: number;
  uploaded_by: string;
  uploader_name?: string;
  download_count?: number;
  created_at: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
}
