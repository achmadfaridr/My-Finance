import { Eye, EyeOff, LogIn, Menu, Moon, Plus, Sun, UserCheck } from 'lucide-react';
import type { ThemeMode } from '../../hooks/useTheme';
import type { PageId } from '../../types/finance';
import { PAGE_TITLES } from './Sidebar';

interface TopbarProps {
  activePage: PageId;
  masked: boolean;
  theme: ThemeMode;
  userEmail: string | null;
  onOpenMobileMenu: () => void;
  onToggleMask: () => void;
  onToggleTheme: () => void;
  onOpenNewTx: () => void;
  onOpenAuth: () => void;
}

export function Topbar({
  activePage,
  masked,
  theme,
  userEmail,
  onOpenMobileMenu,
  onToggleMask,
  onToggleTheme,
  onOpenNewTx,
  onOpenAuth,
}: TopbarProps) {
  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 md:px-6 py-3 border-b backdrop-blur-md"
      style={{
        background: 'color-mix(in srgb, var(--bg-body) 86%, transparent)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-xl border shrink-0"
          style={{ borderColor: 'var(--border)' }}
          aria-label="Buka Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-lg font-bold leading-tight truncate">{PAGE_TITLES[activePage]}</h1>
          <p className="text-xs hidden sm:block truncate" style={{ color: 'var(--text-muted)' }}>
            Net Worth, Arus Kas &amp; Portofolio Investasi (IDR)
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenAuth}
          className="btn-secondary flex items-center gap-1.5"
          title={userEmail ? `Masuk sebagai ${userEmail}` : 'Masuk / Daftar Akun Supabase'}
        >
          {userEmail ? (
            <>
              <UserCheck className="w-4 h-4 text-emerald-500" />
              <span className="hidden lg:inline max-w-[140px] truncate">{userEmail}</span>
            </>
          ) : (
            <>
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">Masuk</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleMask}
          className="btn-secondary flex items-center gap-1.5"
          aria-label={masked ? 'Tampilkan nominal' : 'Sembunyikan nominal'}
        >
          {masked ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <span className="hidden sm:inline">{masked ? 'Tampilkan' : 'Sembunyikan'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="btn-secondary flex items-center gap-1.5"
          aria-label="Ganti tema"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenNewTx}
          className="btn-primary flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Catat Transaksi</span>
        </button>
      </div>
    </header>
  );
}
