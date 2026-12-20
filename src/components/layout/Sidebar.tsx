import {
  CandlestickChart,
  CheckCircle2,
  Cloud,
  CloudOff,
  CreditCard,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  PieChart,
  PiggyBank,
  ScrollText,
  Settings,
  Wallet,
} from 'lucide-react';
import type { PageId } from '../../types/finance';

export const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dasbor',
  transactions: 'Mutasi Rekening',
  accounts: 'Akun & Kantong',
  budgets: 'Anggaran',
  savings: 'Target Tabungan',
  debts: 'Cicilan & Utang',
  portfolio: 'Portofolio & Aset',
  reports: 'Laporan 3 Tab',
  reconciliation: 'Rekonsiliasi Saldo',
  activity: 'Activity Log',
  settings: 'Pengaturan',
};

interface SidebarProps {
  activePage: PageId;
  open: boolean;
  streakDays: number;
  cloudMode: 'synced' | 'syncing' | 'error' | 'local';
  isAuthenticated: boolean;
  onSelectPage: (page: PageId) => void;
  onCloseMobile: () => void;
}

export function Sidebar({
  activePage,
  open,
  streakDays,
  cloudMode,
  isAuthenticated,
  onSelectPage,
  onCloseMobile,
}: SidebarProps) {
  const navBtn = (id: PageId, icon: React.ReactNode, label: string) => (
    <button
      key={id}
      type="button"
      className={`fv-nav-item ${activePage === id ? 'active' : ''}`}
      onClick={() => {
        onSelectPage(id);
        onCloseMobile();
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  const syncText = !isAuthenticated
    ? 'Mode Lokal • Siap Supabase'
    : cloudMode === 'syncing'
      ? 'Menyinkronkan ke Supabase…'
      : cloudMode === 'error'
        ? 'Gagal sinkron (cek koneksi)'
        : 'Tersinkron ke Supabase';

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar p-4 flex flex-col gap-3 ${open ? 'open' : ''}`}>
        <div
          className="flex items-center gap-3 px-2.5 py-2.5 rounded-2xl"
          style={{ background: 'var(--bg-elevated)' }}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-white text-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#2563EB,#14B8A6)' }}
          >
            MF
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-base leading-tight">MyFinance</div>
            <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
              M-Banking &amp; Portfolio
            </div>
          </div>
        </div>

        <nav className="flex flex-col gap-0.5 mt-1">
          {navBtn('dashboard', <LayoutDashboard className="w-[18px] h-[18px] shrink-0" />, 'Dasbor')}

          <div
            className="text-[11px] font-bold uppercase tracking-wider px-3 pt-3 pb-1"
            style={{ color: 'var(--text-muted)' }}
          >
            Keuangan &amp; Kas
          </div>
          {navBtn('transactions', <ScrollText className="w-[18px] h-[18px] shrink-0" />, 'Mutasi Rekening')}
          {navBtn('accounts', <Wallet className="w-[18px] h-[18px] shrink-0" />, 'Akun & Kantong')}
          {navBtn('budgets', <PieChart className="w-[18px] h-[18px] shrink-0" />, 'Anggaran')}
          {navBtn('savings', <PiggyBank className="w-[18px] h-[18px] shrink-0" />, 'Target Tabungan')}
          {navBtn('debts', <CreditCard className="w-[18px] h-[18px] shrink-0" />, 'Cicilan & Utang')}

          <div
            className="text-[11px] font-bold uppercase tracking-wider px-3 pt-3 pb-1"
            style={{ color: 'var(--text-muted)' }}
          >
            Investasi &amp; Analitik
          </div>
          {navBtn('portfolio', <CandlestickChart className="w-[18px] h-[18px] shrink-0" />, 'Portofolio & Aset')}
          {navBtn('reports', <FileSpreadsheet className="w-[18px] h-[18px] shrink-0" />, 'Laporan 3 Tab')}
          {navBtn('reconciliation', <CheckCircle2 className="w-[18px] h-[18px] shrink-0" />, 'Rekonsiliasi Saldo')}
          {navBtn('activity', <History className="w-[18px] h-[18px] shrink-0" />, 'Activity Log')}

          <div
            className="text-[11px] font-bold uppercase tracking-wider px-3 pt-3 pb-1"
            style={{ color: 'var(--text-muted)' }}
          >
            Sistem
          </div>
          {navBtn('settings', <Settings className="w-[18px] h-[18px] shrink-0" />, 'Pengaturan')}
        </nav>

        <div
          className="mt-auto p-3 rounded-2xl border"
          style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
        >
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Kebiasaan Mencatat
          </div>
          <div className="text-sm font-bold text-emerald-500 mt-0.5">Streak {streakDays} Hari</div>
          <div
            className="text-[11px] mt-1.5 flex items-center gap-1.5"
            style={{ color: isAuthenticated && cloudMode === 'error' ? 'var(--expense)' : 'var(--text-muted)' }}
          >
            {isAuthenticated ? (
              <Cloud className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            ) : (
              <CloudOff className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">{syncText}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
