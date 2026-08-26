import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { 
  UserProfile, 
  DesignRequest, 
  DesignResult, 
  ArchiveTemplate, 
  RequestStatus, 
  ResultType, 
  Role,
  StatusLog
} from '../types';

// Keys for LocalStorage
const STORAGE_KEY_SUPABASE_CONFIG = 'srd_supabase_config_v1';
const STORAGE_KEY_PROFILES = 'srd_profiles_v1';
const STORAGE_KEY_REQUESTS = 'srd_requests_v1';
const STORAGE_KEY_TEMPLATES = 'srd_templates_v1';
const STORAGE_KEY_CURRENT_USER = 'srd_current_user_v1';

// Initial Demo Users (All dummy accounts removed)
export const DEMO_PROFILES: UserProfile[] = [];

// Initial Demo Requests (Empty, mock data removed)
const INITIAL_REQUESTS: DesignRequest[] = [];

// Initial Archive Templates (Empty, mock data removed)
const INITIAL_TEMPLATES: ArchiveTemplate[] = [];

// Helper: Generate UUID v4 (with fallback for HTTP / non-secure contexts)
export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Helper: Username to internal dummy email
export function usernameToEmail(username: string): string {
  const clean = username.trim().toLowerCase();
  if (clean.includes('@')) {
    return clean;
  }
  const sanitized = clean.replace(/[^a-z0-9._-]/g, '');
  return `${sanitized}@internal.local`;
}

// Check file limits (10MB)
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.pdf', '.psd', '.ai', '.eps', '.zip', '.rar', '.docx', '.svg'];

export function validateFile(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: `Ukuran file "${file.name}" melebihi batas maksimal 10MB (${(file.size / (1024*1024)).toFixed(1)}MB).` };
  }
  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { valid: false, error: `Format file "${ext}" tidak didukung. Harap unggah format ${ALLOWED_EXTENSIONS.join(', ')}.` };
  }
  return { valid: true };
}

// -------------------------------------------------------------
// SUPABASE CLIENT INITIALIZATION & DATA REPOSITORY
// -------------------------------------------------------------
class SupabaseService {
  private client: SupabaseClient | null = null;
  private isSupabaseActive = false;

  constructor() {
    this.initFromStorage();
  }

  private initFromStorage() {
    try {
      const configStr = localStorage.getItem(STORAGE_KEY_SUPABASE_CONFIG);
      const url = import.meta.env.VITE_SUPABASE_URL || (configStr ? JSON.parse(configStr).url : '');
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || (configStr ? JSON.parse(configStr).anonKey : '');

      if (url && anonKey && url.startsWith('http')) {
        this.client = createClient(url, anonKey);
        this.isSupabaseActive = true;
      }
    } catch {
      this.client = null;
      this.isSupabaseActive = false;
    }

    // Initialize local stores if empty, and make sure existing dummy accounts are removed
    const storedProfiles = localStorage.getItem(STORAGE_KEY_PROFILES);
    if (!storedProfiles) {
      localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(DEMO_PROFILES));
    } else {
      try {
        const parsed: UserProfile[] = JSON.parse(storedProfiles);
        // Filter out all dummy accounts (admin and departments)
        const filtered = parsed.filter(
          p => p.username !== 'dept_kaderisasi' && p.username !== 'dept_humas' && p.username !== 'admin_kominfo'
        );
        localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(filtered));
      } catch {
        localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(DEMO_PROFILES));
      }
    }
    // Filter out dummy requests from local storage if they exist
    const storedRequests = localStorage.getItem(STORAGE_KEY_REQUESTS);
    if (!storedRequests) {
      localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(INITIAL_REQUESTS));
    } else {
      try {
        const parsed: DesignRequest[] = JSON.parse(storedRequests);
        const filtered = parsed.filter(r => r.id !== 'req-001' && r.id !== 'req-002' && r.id !== 'req-003');
        localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(filtered));
      } catch {
        localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(INITIAL_REQUESTS));
      }
    }

    // Filter out dummy templates from local storage if they exist
    const storedTemplates = localStorage.getItem(STORAGE_KEY_TEMPLATES);
    if (!storedTemplates) {
      localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(INITIAL_TEMPLATES));
    } else {
      try {
        const parsed: ArchiveTemplate[] = JSON.parse(storedTemplates);
        const filtered = parsed.filter(t => !['tmpl-1', 'tmpl-2', 'tmpl-3', 'tmpl-4', 'tmpl-5'].includes(t.id));
        localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(filtered));
      } catch {
        localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(INITIAL_TEMPLATES));
      }
    }
  }

  public getSupabaseConfig(): { url: string; anonKey: string; isConnected: boolean } {
    const configStr = localStorage.getItem(STORAGE_KEY_SUPABASE_CONFIG);
    const parsed = configStr ? JSON.parse(configStr) : { url: '', anonKey: '' };
    return {
      url: parsed.url || import.meta.env.VITE_SUPABASE_URL || '',
      anonKey: parsed.anonKey || import.meta.env.VITE_SUPABASE_ANON_KEY || '',
      isConnected: this.isSupabaseActive && !!this.client,
    };
  }

  public setSupabaseConfig(url: string, anonKey: string): boolean {
    if (!url || !anonKey) {
      localStorage.removeItem(STORAGE_KEY_SUPABASE_CONFIG);
      this.client = null;
      this.isSupabaseActive = false;
      return true;
    }
    try {
      this.client = createClient(url.trim(), anonKey.trim());
      this.isSupabaseActive = true;
      localStorage.setItem(STORAGE_KEY_SUPABASE_CONFIG, JSON.stringify({ url: url.trim(), anonKey: anonKey.trim() }));
      return true;
    } catch {
      return false;
    }
  }

  public getProfiles(): UserProfile[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY_PROFILES);
      return data ? JSON.parse(data) : DEMO_PROFILES;
    } catch {
      return DEMO_PROFILES;
    }
  }

  public getCurrentUser(): UserProfile | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  public setCurrentUser(user: UserProfile | null) {
    if (user) {
      localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    }
  }

  // AUTH: Sign In with username & password
  public async signIn(username: string, password: string): Promise<{ user: UserProfile | null; error?: string }> {
    const cleanUsername = username.trim().toLowerCase();
    const email = usernameToEmail(cleanUsername);

    if (this.isSupabaseActive && this.client) {
      try {
        const { data, error } = await this.client.auth.signInWithPassword({
          email,
          password
        });
        if (error) {
          return { user: null, error: `Gagal login Supabase: ${error.message}` };
        }
        if (data.user) {
          // Fetch profile
          const { data: profile, error: profileError } = await this.client
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profileError || !profile) {
            // Attempt auto-creation of profile for convenience if it doesn't exist yet
            try {
              const defaultProfile = {
                id: data.user.id,
                username: cleanUsername.includes('@') ? cleanUsername.split('@')[0] : cleanUsername,
                nama_lengkap: data.user.user_metadata?.nama_lengkap || data.user.email?.split('@')[0] || 'User Baru',
                role: 'departemen' // Default role
              };
              
              const { error: insertError } = await this.client
                .from('profiles')
                .insert(defaultProfile);
              
              if (!insertError) {
                this.setCurrentUser(defaultProfile as UserProfile);
                return { user: defaultProfile as UserProfile };
              }
            } catch (e) {
              console.error('Failed to auto-create profile:', e);
            }
            
            return { 
              user: null, 
              error: `Otentikasi berhasil, namun profil akun dengan ID "${data.user.id}" tidak ditemukan di tabel 'profiles' database Supabase Anda.` 
            };
          }

          this.setCurrentUser(profile as UserProfile);
          return { user: profile as UserProfile };
        }
      } catch (err: any) {
        return { user: null, error: `Terjadi error saat menghubungi Supabase: ${err.message}` };
      }
    }

    // Local authentication fallback (Only if Supabase is NOT active)
    return { 
      user: null, 
      error: `Koneksi Supabase tidak aktif. Harap periksa apakah Anda sudah menambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY ke Environment Variables di dashboard Vercel Anda, lalu lakukan redeploy.` 
    };
  }

  // AUTH: Sign Up new Department
  public async registerDepartment(
    username: string, 
    nama_lengkap: string, 
    nama_departemen: string, 
    role: Role = 'departemen'
  ): Promise<{ user: UserProfile | null; error?: string }> {
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    const profiles = this.getProfiles();

    if (profiles.some(p => p.username.toLowerCase() === cleanUsername)) {
      return { user: null, error: `Username "${cleanUsername}" sudah digunakan.` };
    }

    const newProfile: UserProfile = {
      id: 'user-' + Date.now(),
      username: cleanUsername,
      nama_lengkap: nama_lengkap.trim(),
      role,
      nama_departemen: role === 'departemen' ? nama_departemen.trim() : null,
      created_at: new Date().toISOString()
    };

    profiles.push(newProfile);
    localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(profiles));
    return { user: newProfile };
  }

  public signOut() {
    if (this.isSupabaseActive && this.client) {
      this.client.auth.signOut().catch(() => {});
    }
    this.setCurrentUser(null);
  }

  // -------------------------------------------------------------
  // DESIGN REQUESTS (RLS ENFORCED)
  // -------------------------------------------------------------
  public async getRequests(currentUser: UserProfile): Promise<DesignRequest[]> {
    if (this.isSupabaseActive && this.client) {
      try {
        let query = this.client
          .from('design_requests')
          .select(`
            *,
            user_profile:profiles(*),
            files:request_files(*),
            result:design_results(*),
            logs:status_logs(*)
          `)
          .order('created_at', { ascending: false });

        if (currentUser.role !== 'admin_kominfo') {
          query = query.eq('user_id', currentUser.id);
        }

        const { data, error } = await query;
        if (!error && data) {
          return data as DesignRequest[];
        }
      } catch (e) {
        console.warn('Failed to query supabase, using local storage:', e);
      }
    }

    // Local Storage retrieval
    try {
      const dataStr = localStorage.getItem(STORAGE_KEY_REQUESTS);
      const allRequests: DesignRequest[] = dataStr ? JSON.parse(dataStr) : INITIAL_REQUESTS;
      
      if (currentUser.role === 'admin_kominfo') {
        return allRequests;
      }
      return allRequests.filter(r => r.user_id === currentUser.id);
    } catch {
      return [];
    }
  }

  public async createRequest(
    currentUser: UserProfile,
    data: {
      judul: string;
      deskripsi: string;
      tanggal_acara: string;
      deadline: string;
    },
    attachedFiles: Array<{ name: string; url: string; size?: number; type?: string }>
  ): Promise<{ request: DesignRequest | null; error?: string }> {
    const newId = generateUUID();
    const now = new Date().toISOString();

    if (this.isSupabaseActive && this.client) {
      try {
        const { data: requestData, error: requestError } = await this.client
          .from('design_requests')
          .insert({
            id: newId,
            user_id: currentUser.id,
            judul: data.judul.trim(),
            deskripsi: data.deskripsi.trim(),
            tanggal_acara: data.tanggal_acara,
            deadline: data.deadline,
            status: 'pending',
            is_seen_by_dept: false
          })
          .select()
          .single();

        if (requestError) throw requestError;

        if (attachedFiles.length > 0) {
          const filesToInsert = attachedFiles.map(f => ({
            id: generateUUID(),
            request_id: newId,
            file_name: f.name,
            file_url: f.url,
            file_size: f.size || 1024000
          }));

          const { error: filesError } = await this.client
            .from('request_files')
            .insert(filesToInsert);

          if (filesError) throw filesError;
        }

        const { error: logError } = await this.client
          .from('status_logs')
          .insert({
            id: generateUUID(),
            request_id: newId,
            from_status: 'created',
            to_status: 'pending',
            changed_by_name: currentUser.nama_lengkap,
            changed_by_role: currentUser.role,
            catatan: 'Pengajuan request desain baru'
          });

        if (logError) throw logError;

        const fullRequest: DesignRequest = {
          ...requestData,
          user_profile: currentUser,
          files: attachedFiles.map((f, i) => ({
            id: `file-${newId}-${i}`,
            request_id: newId,
            file_name: f.name,
            file_url: f.url,
            file_size: f.size || 1024000,
            uploaded_at: now
          })),
          result: null,
          logs: [{
            id: `log-${newId}`,
            request_id: newId,
            from_status: 'created',
            to_status: 'pending',
            changed_by_name: currentUser.nama_lengkap,
            changed_by_role: currentUser.role,
            catatan: 'Pengajuan request desain baru',
            created_at: now
          }]
        };

        return { request: fullRequest };
      } catch (err: any) {
        console.error('Supabase createRequest failed:', err);
        return { request: null, error: err.message };
      }
    }

    const requestFiles = attachedFiles.map((f, i) => ({
      id: `file-${Date.now()}-${i}`,
      request_id: newId,
      file_name: f.name,
      file_url: f.url,
      file_size: f.size || 1024000,
      file_type: f.type || 'image/jpeg',
      uploaded_at: now
    }));

    const initialLog: StatusLog = {
      id: `log-${Date.now()}`,
      request_id: newId,
      from_status: 'created',
      to_status: 'pending',
      changed_by_name: currentUser.nama_lengkap,
      changed_by_role: currentUser.role,
      catatan: 'Pengajuan request desain baru',
      created_at: now
    };

    const newRequest: DesignRequest = {
      id: newId,
      user_id: currentUser.id,
      user_profile: currentUser,
      judul: data.judul.trim(),
      deskripsi: data.deskripsi.trim(),
      tanggal_acara: data.tanggal_acara,
      deadline: data.deadline,
      status: 'pending',
      is_seen_by_dept: false,
      created_at: now,
      updated_at: now,
      files: requestFiles,
      result: null,
      logs: [initialLog]
    };

    const all = this.getAllRequestsRaw();
    all.unshift(newRequest);
    this.saveRequestsRaw(all);

    return { request: newRequest };
  }

  public async updateRequest(
    currentUser: UserProfile,
    requestId: string,
    data: {
      judul: string;
      deskripsi: string;
      tanggal_acara: string;
      deadline: string;
    },
    newFiles?: Array<{ name: string; url: string; size?: number; type?: string }>,
    removedFileIds?: string[]
  ): Promise<{ success: boolean; error?: string }> {
    if (this.isSupabaseActive && this.client) {
      try {
        const { error: updateError } = await this.client
          .from('design_requests')
          .update({
            judul: data.judul.trim(),
            deskripsi: data.deskripsi.trim(),
            tanggal_acara: data.tanggal_acara,
            deadline: data.deadline,
            updated_at: new Date().toISOString()
          })
          .eq('id', requestId);

        if (updateError) throw updateError;

        if (removedFileIds && removedFileIds.length > 0) {
          const { error: deleteFilesError } = await this.client
            .from('request_files')
            .delete()
            .in('id', removedFileIds);
          if (deleteFilesError) throw deleteFilesError;
        }

        if (newFiles && newFiles.length > 0) {
          const filesToInsert = newFiles.map(f => ({
            id: generateUUID(),
            request_id: requestId,
            file_name: f.name,
            file_url: f.url,
            file_size: f.size || 1024000
          }));

          const { error: insertFilesError } = await this.client
            .from('request_files')
            .insert(filesToInsert);
          if (insertFilesError) throw insertFilesError;
        }

        return { success: true };
      } catch (err: any) {
        console.error('Supabase updateRequest failed:', err);
        return { success: false, error: err.message };
      }
    }

    const all = this.getAllRequestsRaw();
    const index = all.findIndex(r => r.id === requestId);
    if (index === -1) return { success: false, error: 'Request tidak ditemukan.' };

    const req = all[index];
    if (currentUser.role !== 'admin_kominfo' && (req.user_id !== currentUser.id || req.status !== 'pending')) {
      return { success: false, error: 'Anda hanya dapat mengubah request milik sendiri yang berstatus Pending.' };
    }

    req.judul = data.judul.trim();
    req.deskripsi = data.deskripsi.trim();
    req.tanggal_acara = data.tanggal_acara;
    req.deadline = data.deadline;
    req.updated_at = new Date().toISOString();

    let currentFiles = req.files || [];
    if (removedFileIds && removedFileIds.length > 0) {
      currentFiles = currentFiles.filter(f => !removedFileIds.includes(f.id));
    }
    if (newFiles && newFiles.length > 0) {
      const added = newFiles.map((f, i) => ({
        id: `file-${Date.now()}-${i}`,
        request_id: requestId,
        file_name: f.name,
        file_url: f.url,
        file_size: f.size || 1024000,
        file_type: f.type || 'image/jpeg',
        uploaded_at: new Date().toISOString()
      }));
      currentFiles = [...currentFiles, ...added];
    }
    req.files = currentFiles;

    all[index] = req;
    this.saveRequestsRaw(all);
    return { success: true };
  }

  public async deleteRequest(currentUser: UserProfile, requestId: string): Promise<{ success: boolean; error?: string }> {
    if (this.isSupabaseActive && this.client) {
      try {
        const { error } = await this.client
          .from('design_requests')
          .delete()
          .eq('id', requestId);

        if (error) throw error;
        return { success: true };
      } catch (err: any) {
        console.error('Supabase deleteRequest failed:', err);
        return { success: false, error: err.message };
      }
    }

    const all = this.getAllRequestsRaw();
    const target = all.find(r => r.id === requestId);
    if (!target) return { success: false, error: 'Request tidak ditemukan.' };

    if (currentUser.role !== 'admin_kominfo' && (target.user_id !== currentUser.id || target.status !== 'pending')) {
      return { success: false, error: 'Anda hanya dapat menghapus request milik sendiri yang berstatus Pending.' };
    }

    const filtered = all.filter(r => r.id !== requestId);
    this.saveRequestsRaw(filtered);
    return { success: true };
  }

  // STATUS WORKFLOW (ADMIN)
  public async updateRequestStatus(
    currentUser: UserProfile,
    requestId: string,
    newStatus: RequestStatus,
    catatan?: string
  ): Promise<{ success: boolean; error?: string }> {
    if (currentUser.role !== 'admin_kominfo') {
      return { success: false, error: 'Hanya Admin Kominfo yang memiliki hak mengubah status pengerjaan.' };
    }

    if (this.isSupabaseActive && this.client) {
      try {
        const { data: currentReq, error: fetchError } = await this.client
          .from('design_requests')
          .select('status')
          .eq('id', requestId)
          .single();

        if (fetchError) throw fetchError;

        const { error: updateError } = await this.client
          .from('design_requests')
          .update({
            status: newStatus,
            is_seen_by_dept: newStatus === 'selesai' ? false : true,
            updated_at: new Date().toISOString()
          })
          .eq('id', requestId);

        if (updateError) throw updateError;

        const { error: logError } = await this.client
          .from('status_logs')
          .insert({
            id: generateUUID(),
            request_id: requestId,
            from_status: currentReq.status,
            to_status: newStatus,
            changed_by_name: currentUser.nama_lengkap,
            changed_by_role: currentUser.role,
            catatan: catatan || (newStatus === 'diproses' ? 'Pengerjaan dimulai oleh tim Kominfo' : 'Status diperbarui')
          });

        if (logError) throw logError;
        return { success: true };
      } catch (err: any) {
        console.error('Supabase updateRequestStatus failed:', err);
        return { success: false, error: err.message };
      }
    }

    const all = this.getAllRequestsRaw();
    const index = all.findIndex(r => r.id === requestId);
    if (index === -1) return { success: false, error: 'Request tidak ditemukan.' };

    const req = all[index];
    const prevStatus = req.status;
    req.status = newStatus;
    req.updated_at = new Date().toISOString();
    if (newStatus === 'selesai') {
      req.is_seen_by_dept = false;
    }

    const newLog: StatusLog = {
      id: `log-${Date.now()}`,
      request_id: requestId,
      from_status: prevStatus,
      to_status: newStatus,
      changed_by_name: currentUser.nama_lengkap,
      changed_by_role: currentUser.role,
      catatan: catatan || (newStatus === 'diproses' ? 'Pengerjaan dimulai oleh tim Kominfo' : 'Status diperbarui'),
      created_at: new Date().toISOString()
    };

    req.logs = [...(req.logs || []), newLog];
    all[index] = req;
    this.saveRequestsRaw(all);
    return { success: true };
  }

  // DESIGN RESULTS (ADMIN)
  public async submitResult(
    currentUser: UserProfile,
    requestId: string,
    data: {
      tipe_hasil: ResultType;
      file_url?: string;
      file_name?: string;
      file_size?: number;
      link_url?: string;
      catatan?: string;
    }
  ): Promise<{ success: boolean; error?: string }> {
    if (currentUser.role !== 'admin_kominfo') {
      return { success: false, error: 'Hanya Admin Kominfo yang dapat mengunggah hasil desain.' };
    }

    if (this.isSupabaseActive && this.client) {
      try {
        const { data: currentReq, error: fetchError } = await this.client
          .from('design_requests')
          .select('status')
          .eq('id', requestId)
          .single();

        if (fetchError) throw fetchError;

        const resultObj = {
          request_id: requestId,
          tipe_hasil: data.tipe_hasil,
          file_url: data.tipe_hasil === 'file' ? (data.file_url || null) : null,
          file_name: data.tipe_hasil === 'file' ? (data.file_name || null) : null,
          file_size: data.file_size || null,
          link_url: data.tipe_hasil !== 'file' ? data.link_url : null,
          catatan: data.catatan?.trim() || null,
          updated_at: new Date().toISOString()
        };

        const { error: upsertError } = await this.client
          .from('design_results')
          .upsert(resultObj, { onConflict: 'request_id' });

        if (upsertError) throw upsertError;

        const { error: updateError } = await this.client
          .from('design_requests')
          .update({
            status: 'selesai',
            is_seen_by_dept: false,
            updated_at: new Date().toISOString()
          })
          .eq('id', requestId);

        if (updateError) throw updateError;

        const { error: logError } = await this.client
          .from('status_logs')
          .insert({
            id: generateUUID(),
            request_id: requestId,
            from_status: currentReq.status === 'selesai' ? 'diproses' : currentReq.status,
            to_status: 'selesai',
            changed_by_name: currentUser.nama_lengkap,
            changed_by_role: currentUser.role,
            catatan: data.catatan ? `Hasil diunggah: ${data.catatan}` : 'Hasil desain diunggah dan siap diunduh'
          });

        if (logError) throw logError;
        return { success: true };
      } catch (err: any) {
        console.error('Supabase submitResult failed:', err);
        return { success: false, error: err.message };
      }
    }

    const all = this.getAllRequestsRaw();
    const index = all.findIndex(r => r.id === requestId);
    if (index === -1) return { success: false, error: 'Request tidak ditemukan.' };

    const req = all[index];
    const resultId = req.result?.id || 'res-' + Date.now();
    const now = new Date().toISOString();

    const resultObj: DesignResult = {
      id: resultId,
      request_id: requestId,
      tipe_hasil: data.tipe_hasil,
      file_url: data.tipe_hasil === 'file' ? (data.file_url || 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=1200&auto=format&fit=crop&q=80') : null,
      file_name: data.tipe_hasil === 'file' ? (data.file_name || 'Desain_Final_Kominfo.png') : null,
      file_size: data.file_size || 3500000,
      link_url: data.tipe_hasil !== 'file' ? data.link_url : null,
      catatan: data.catatan?.trim() || null,
      created_at: req.result?.created_at || now,
      updated_at: now
    };

    req.result = resultObj;
    req.status = 'selesai';
    req.is_seen_by_dept = false;
    req.updated_at = now;

    const log: StatusLog = {
      id: `log-${Date.now()}`,
      request_id: requestId,
      from_status: req.status === 'selesai' ? 'diproses' : req.status,
      to_status: 'selesai',
      changed_by_name: currentUser.nama_lengkap,
      changed_by_role: currentUser.role,
      catatan: data.catatan ? `Hasil diunggah: ${data.catatan}` : 'Hasil desain diunggah dan siap diunduh',
      created_at: now
    };
    req.logs = [...(req.logs || []), log];

    all[index] = req;
    this.saveRequestsRaw(all);
    return { success: true };
  }

  public async deleteResult(currentUser: UserProfile, requestId: string): Promise<{ success: boolean; error?: string }> {
    if (currentUser.role !== 'admin_kominfo') {
      return { success: false, error: 'Hanya Admin Kominfo yang dapat menghapus hasil desain.' };
    }

    if (this.isSupabaseActive && this.client) {
      try {
        const { error: deleteResultError } = await this.client
          .from('design_results')
          .delete()
          .eq('request_id', requestId);

        if (deleteResultError) throw deleteResultError;

        const { error: updateError } = await this.client
          .from('design_requests')
          .update({
            status: 'diproses',
            updated_at: new Date().toISOString()
          })
          .eq('id', requestId);

        if (updateError) throw updateError;
        return { success: true };
      } catch (err: any) {
        console.error('Supabase deleteResult failed:', err);
        return { success: false, error: err.message };
      }
    }

    const all = this.getAllRequestsRaw();
    const index = all.findIndex(r => r.id === requestId);
    if (index === -1) return { success: false, error: 'Request tidak ditemukan.' };

    all[index].result = null;
    all[index].status = 'diproses';
    all[index].updated_at = new Date().toISOString();

    this.saveRequestsRaw(all);
    return { success: true };
  }

  public async markResultAsSeen(currentUser: UserProfile, requestId: string) {
    if (this.isSupabaseActive && this.client) {
      try {
        const { error } = await this.client
          .from('design_requests')
          .update({ is_seen_by_dept: true })
          .eq('id', requestId);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase markResultAsSeen failed:', err);
      }
      return;
    }

    const all = this.getAllRequestsRaw();
    const index = all.findIndex(r => r.id === requestId && r.user_id === currentUser.id);
    if (index !== -1 && !all[index].is_seen_by_dept) {
      all[index].is_seen_by_dept = true;
      this.saveRequestsRaw(all);
    }
  }

  // -------------------------------------------------------------
  // ARCHIVE TEMPLATES
  // -------------------------------------------------------------
  public async getTemplates(): Promise<ArchiveTemplate[]> {
    if (this.isSupabaseActive && this.client) {
      try {
        const { data, error } = await this.client
          .from('archive_templates')
          .select(`
            *,
            uploader:profiles(nama_lengkap)
          `)
          .order('created_at', { ascending: false });

        if (!error && data) {
          return data.map((item: any) => ({
            id: item.id,
            judul: item.judul,
            kategori: item.kategori,
            file_url: item.file_url,
            file_name: item.file_name || 'file_template',
            preview_url: item.preview_url || item.file_url,
            file_size: item.file_size || 5000000,
            uploaded_by: item.uploaded_by,
            uploader_name: item.uploader?.nama_lengkap || item.uploader_name || 'Admin Kominfo',
            download_count: item.download_count || 0,
            created_at: item.created_at
          }));
        }
      } catch (e) {
        console.warn('Failed to query supabase templates, using local storage:', e);
      }
    }

    try {
      const dataStr = localStorage.getItem(STORAGE_KEY_TEMPLATES);
      return dataStr ? JSON.parse(dataStr) : INITIAL_TEMPLATES;
    } catch {
      return INITIAL_TEMPLATES;
    }
  }

  public async uploadTemplate(
    currentUser: UserProfile,
    data: {
      judul: string;
      kategori: string;
      file_name: string;
      file_url: string;
      file_size?: number;
      preview_url?: string;
    }
  ): Promise<{ template: ArchiveTemplate | null; error?: string }> {
    if (currentUser.role !== 'admin_kominfo') {
      return { template: null, error: 'Hanya Admin Kominfo yang dapat mengunggah template arsip.' };
    }

    if (this.isSupabaseActive && this.client) {
      try {
        const templateId = generateUUID();
        // Insert only columns that exist in the base schema to prevent undefined column errors.
        const insertData = {
          id: templateId,
          judul: data.judul.trim(),
          kategori: data.kategori,
          file_url: data.file_url,
          file_name: data.file_name,
          uploaded_by: currentUser.id
        };

        const { error } = await this.client
          .from('archive_templates')
          .insert(insertData);

        if (error) throw error;

        const newTemplate: ArchiveTemplate = {
          id: templateId,
          judul: data.judul.trim(),
          kategori: data.kategori,
          file_url: data.file_url,
          file_name: data.file_name,
          preview_url: data.preview_url || data.file_url,
          file_size: data.file_size || 5000000,
          uploaded_by: currentUser.id,
          uploader_name: currentUser.nama_lengkap,
          download_count: 0,
          created_at: new Date().toISOString()
        };

        return { template: newTemplate };
      } catch (err: any) {
        console.error('Supabase uploadTemplate failed:', err);
        return { template: null, error: err.message };
      }
    }

    const templates = await this.getTemplates();
    const newTemplate: ArchiveTemplate = {
      id: 'tmpl-' + Date.now(),
      judul: data.judul.trim(),
      kategori: data.kategori,
      file_url: data.file_url,
      file_name: data.file_name,
      file_size: data.file_size || 5000000,
      preview_url: data.preview_url || data.file_url,
      uploaded_by: currentUser.id,
      uploader_name: currentUser.nama_lengkap,
      download_count: 0,
      created_at: new Date().toISOString()
    };

    templates.unshift(newTemplate);
    localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(templates));
    return { template: newTemplate };
  }

  public async deleteTemplate(currentUser: UserProfile, templateId: string): Promise<{ success: boolean; error?: string }> {
    if (currentUser.role !== 'admin_kominfo') {
      return { success: false, error: 'Hanya Admin Kominfo yang dapat menghapus template arsip.' };
    }

    if (this.isSupabaseActive && this.client) {
      try {
        const { error } = await this.client
          .from('archive_templates')
          .delete()
          .eq('id', templateId);

        if (error) throw error;
        return { success: true };
      } catch (err: any) {
        console.error('Supabase deleteTemplate failed:', err);
        return { success: false, error: err.message };
      }
    }

    const templates = await this.getTemplates();
    const filtered = templates.filter(t => t.id !== templateId);
    localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(filtered));
    return { success: true };
  }

  public async incrementTemplateDownload(templateId: string) {
    if (this.isSupabaseActive && this.client) {
      try {
        const { data, error: fetchError } = await this.client
          .from('archive_templates')
          .select('download_count')
          .eq('id', templateId)
          .single();

        if (fetchError) throw fetchError;

        const currentCount = data?.download_count || 0;

        const { error } = await this.client
          .from('archive_templates')
          .update({ download_count: currentCount + 1 })
          .eq('id', templateId);

        if (error) throw error;
      } catch (err) {
        console.error('Supabase incrementTemplateDownload failed:', err);
      }
      return;
    }

    const templates = await this.getTemplates();
    const target = templates.find(t => t.id === templateId);
    if (target) {
      target.download_count = (target.download_count || 0) + 1;
      localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(templates));
    }
  }

  // Internal raw storage helpers
  private getAllRequestsRaw(): DesignRequest[] {
    try {
      const dataStr = localStorage.getItem(STORAGE_KEY_REQUESTS);
      return dataStr ? JSON.parse(dataStr) : INITIAL_REQUESTS;
    } catch {
      return INITIAL_REQUESTS;
    }
  }

  private saveRequestsRaw(requests: DesignRequest[]) {
    localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(requests));
  }

  // Reset to initial demo database
  public resetToDemoData() {
    localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(DEMO_PROFILES));
    localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(INITIAL_REQUESTS));
    localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(INITIAL_TEMPLATES));
  }
}

export const supabaseService = new SupabaseService();
