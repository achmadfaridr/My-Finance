import { useState } from 'react';
import { Cloud, LogOut, ShieldCheck } from 'lucide-react';
import { Modal } from './Modal';

interface AuthModalProps {
  open: boolean;
  isSupabaseConfigured: boolean;
  userEmail: string | null;
  onClose: () => void;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<{ session: unknown | null }>;
  onSignOut: () => Promise<void>;
  onSuccessToast: (msg: string) => void;
}

export function AuthModal({
  open,
  isSupabaseConfigured,
  userEmail,
  onClose,
  onSignIn,
  onSignUp,
  onSignOut,
  onSuccessToast,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await onSignIn(email.trim(), password);
        onSuccessToast('Berhasil masuk ke akun Supabase.');
        onClose();
      } else {
        const res = await onSignUp(email.trim(), password);
        if (res.session) {
          onSuccessToast('Akun berhasil dibuat dan langsung masuk.');
          onClose();
        } else {
          setInfo(
            'Pendaftaran berhasil! Cek inbox email Anda untuk konfirmasi sebelum login.'
          );
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses autentikasi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setSubmitting(true);
    try {
      await onSignOut();
      onSuccessToast('Berhasil keluar. Aplikasi kembali ke mode lokal.');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal keluar.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} title="Akun & Sinkronisasi Supabase" onClose={onClose} maxWidth="max-w-md">
      {!isSupabaseConfigured ? (
        <div className="flex flex-col gap-3 text-sm">
          <div className="p-3.5 rounded-xl bg-amber-500/15 text-amber-500 flex gap-2.5">
            <Cloud className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">Supabase belum dikonfigurasi</div>
              <p className="text-xs mt-1 opacity-90">
                Saat ini MyFinance berjalan normal dalam <b>Mode Lokal</b> (data disimpan di browser
                Anda). Untuk mengaktifkan login &amp; sinkronisasi cloud:
              </p>
            </div>
          </div>
          <ol className="list-decimal list-inside text-xs space-y-1.5" style={{ color: 'var(--text-muted)' }}>
            <li>Buat project baru di Supabase dan jalankan file <code>supabase/schema.sql</code>.</li>
            <li>Salin <code>.env.example</code> menjadi <code>.env.local</code>.</li>
            <li>Isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code>.</li>
            <li>Atur variabel yang sama di Vercel Environment Variables.</li>
          </ol>
          <div className="flex justify-end">
            <button type="button" className="btn-primary" onClick={onClose}>
              Mengerti
            </button>
          </div>
        </div>
      ) : userEmail ? (
        <div className="flex flex-col gap-4">
          <div
            className="p-4 rounded-xl border flex items-center gap-3"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
          >
            <ShieldCheck className="w-8 h-8 text-emerald-500 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Terhubung &amp; Diamankan dengan RLS
              </div>
              <div className="font-bold text-sm truncate">{userEmail}</div>
            </div>
          </div>
          {error && (
            <div className="p-2.5 rounded-xl text-xs bg-rose-500/15 text-rose-500">{error}</div>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Tutup
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSignOut}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-500 border flex items-center gap-1.5"
              style={{ borderColor: 'var(--expense)' }}
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div
            className="grid grid-cols-2 gap-1 p-1 rounded-xl border"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
          >
            <button
              type="button"
              className={`py-1.5 rounded-lg text-xs font-bold transition ${
                mode === 'login' ? 'bg-blue-600 text-white' : ''
              }`}
              onClick={() => {
                setMode('login');
                setError(null);
                setInfo(null);
              }}
            >
              Masuk
            </button>
            <button
              type="button"
              className={`py-1.5 rounded-lg text-xs font-bold transition ${
                mode === 'register' ? 'bg-blue-600 text-white' : ''
              }`}
              onClick={() => {
                setMode('register');
                setError(null);
                setInfo(null);
              }}
            >
              Daftar Akun
            </button>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl text-xs bg-rose-500/15 text-rose-500">{error}</div>
          )}
          {info && (
            <div className="p-2.5 rounded-xl text-xs bg-emerald-500/15 text-emerald-500">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Email
              </label>
              <input
                type="email"
                className="fv-input mt-1"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Password (min. 6 karakter)
              </label>
              <input
                type="password"
                minLength={6}
                className="fv-input mt-1"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary py-2.5 mt-1">
              {submitting
                ? 'Memproses…'
                : mode === 'login'
                  ? 'Masuk & Sinkronkan'
                  : 'Buat Akun Baru'}
            </button>
          </form>
        </div>
      )}
    </Modal>
  );
}
