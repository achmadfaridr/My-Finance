import { useRef } from 'react';
import { Cloud, CloudOff, Download, RefreshCw, Upload } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { downloadFile } from '../lib/format';
import type { FinanceState } from '../types/finance';

interface SettingsPageProps {
  state: FinanceState;
  isSupabaseConfigured: boolean;
  userEmail: string | null;
  cloudMode: 'synced' | 'syncing' | 'error' | 'local';
  onOpenAuth: () => void;
  onSyncNow: () => void;
  onImportJson: (jsonText: string) => void;
  onResetDemo: () => void;
  onEmptyMode: () => void;
  onToast: (msg: string) => void;
}

export function SettingsPage({
  state,
  isSupabaseConfigured,
  userEmail,
  cloudMode,
  onOpenAuth,
  onSyncNow,
  onImportJson,
  onResetDemo,
  onEmptyMode,
  onToast,
}: SettingsPageProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleExportJson = () => {
    downloadFile(
      JSON.stringify(state, null, 2),
      'myfinance-backup.json',
      'application/json;charset=utf-8;'
    );
    onToast('Backup JSON berhasil diunduh.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onImportJson(String(reader.result ?? ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Supabase Cloud Status */}
      <div className="fv-card flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-base">Koneksi Supabase &amp; Sinkronisasi Cloud</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Simpan &amp; sinkronkan seluruh catatan keuangan secara aman per akun dengan Row Level Security (RLS).
            </p>
          </div>
          {isSupabaseConfigured ? (
            userEmail ? (
              <Badge variant="green">
                <Cloud className="w-3 h-3" />
                Terhubung
              </Badge>
            ) : (
              <Badge variant="blue">Siap Login</Badge>
            )
          ) : (
            <Badge variant="amber">
              <CloudOff className="w-3 h-3" />
              Mode Lokal (.env belum diisi)
            </Badge>
          )}
        </div>

        <div
          className="p-3.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-3"
          style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
        >
          <div style={{ color: 'var(--text-muted)' }}>
            {!isSupabaseConfigured ? (
              <>
                Tambahkan <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> pada{' '}
                <code>.env.local</code> (lokal) atau di dashboard <b>Vercel → Environment Variables</b>,
                lalu jalankan <code>supabase/schema.sql</code>.
              </>
            ) : userEmail ? (
              <>
                Login sebagai <b style={{ color: 'var(--text)' }}>{userEmail}</b> • Status:{' '}
                <b>
                  {cloudMode === 'syncing'
                    ? 'Menyinkronkan…'
                    : cloudMode === 'error'
                      ? 'Terjadi error sinkronisasi'
                      : 'Tersinkron'}
                </b>
              </>
            ) : (
              'Supabase sudah aktif. Silakan masuk atau daftar akun untuk menyinkronkan data Anda ke cloud.'
            )}
          </div>
          <div className="flex gap-2">
            {userEmail && (
              <button
                type="button"
                className="btn-secondary inline-flex items-center gap-1.5"
                onClick={onSyncNow}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Sinkron Sekarang
              </button>
            )}
            <button type="button" className="btn-primary" onClick={onOpenAuth}>
              {userEmail ? 'Kelola Akun' : 'Masuk / Daftar'}
            </button>
          </div>
        </div>
      </div>

      {/* Backup & Reset */}
      <div className="fv-card flex flex-col gap-4">
        <div>
          <h2 className="font-bold text-base">Backup, Impor &amp; Reset Data</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Ekspor atau pulihkan seluruh data menggunakan file JSON, reset ke seed data demo, atau mulai dari kosong.
          </p>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleFileChange}
        />

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            className="btn-primary inline-flex items-center gap-1.5"
            onClick={handleExportJson}
          >
            <Download className="w-4 h-4" />
            Export Backup JSON
          </button>
          <button
            type="button"
            className="btn-secondary inline-flex items-center gap-1.5"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="w-4 h-4" />
            Import Backup JSON
          </button>
          <button type="button" className="btn-secondary" onClick={onResetDemo}>
            Reset ke Data Demo
          </button>
          <button
            type="button"
            className="px-4 py-2 rounded-xl border text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition"
            style={{ borderColor: 'var(--expense)' }}
            onClick={onEmptyMode}
          >
            Mode Kosong
          </button>
        </div>
      </div>
    </div>
  );
}
