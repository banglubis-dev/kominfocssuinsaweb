import React from 'react';
import { 
  Palette, 
  Inbox, 
  FolderArchive, 
  LogOut, 
  ShieldCheck, 
  Building2,
  Layers,
  Sun,
  Moon
} from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  currentUser: UserProfile;
  activeTab: 'dashboard' | 'tray' | 'arsip';
  onSelectTab: (tab: 'dashboard' | 'tray' | 'arsip') => void;
  onLogout: () => void;
  unreadFinishedCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  onSelectTab,
  onLogout,
  unreadFinishedCount,
  theme,
  onToggleTheme,
}) => {
  const isAdmin = currentUser.role === 'admin_kominfo';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-blue-400 border border-slate-700 shadow-xs">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">Request Desain</span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/70">
                  Kominfo ↔ Dept
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden md:block">
                Portal Pengajuan & Distribusi Aset Visual
              </p>
            </div>
          </div>

          {/* Nav Navigation Tabs */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              id="nav-dashboard-tab"
              type="button"
              onClick={() => onSelectTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-slate-900 text-white font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>{isAdmin ? 'Dashboard Admin' : 'Request Saya'}</span>
            </button>

            {/* Tray Hasil for Departemen (or quick view for Admin) */}
            <button
              id="nav-tray-tab"
              type="button"
              onClick={() => onSelectTab('tray')}
              className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'tray'
                  ? 'bg-slate-900 text-white font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>Tray Hasil</span>
              {unreadFinishedCount > 0 && (
                <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold text-white bg-emerald-500 rounded-full">
                  {unreadFinishedCount}
                </span>
              )}
            </button>

            {/* Arsip Templates */}
            <button
              id="nav-arsip-tab"
              type="button"
              onClick={() => onSelectTab('arsip')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'arsip'
                  ? 'bg-slate-900 text-white font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <FolderArchive className="w-4 h-4" />
              <span>Arsip Desain</span>
            </button>
          </nav>

          {/* User Profile & Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">

            {/* Profile Pill */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="hidden sm:block text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <span className="text-xs font-semibold text-slate-900 max-w-[140px] truncate">
                    {currentUser.nama_lengkap}
                  </span>
                  {isAdmin ? (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-blue-400 border border-slate-800">
                      <ShieldCheck className="w-3 h-3" /> Admin
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      <Building2 className="w-3 h-3" /> Dept
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 max-w-[160px] truncate">
                  {currentUser.nama_departemen || currentUser.username}
                </p>
              </div>

              {/* Logout Button */}
              <button
                id="btn-logout"
                type="button"
                onClick={onLogout}
                title="Keluar / Ganti Akun"
                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>

              {/* Theme Toggle Button */}
              <button
                id="btn-toggle-theme"
                type="button"
                onClick={onToggleTheme}
                title={theme === 'dark' ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
                className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition-colors ml-1"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-500" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-600" />
                )}
              </button>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
