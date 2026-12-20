import { useState } from 'react';
import {
  CandlestickChart,
  CloudOff,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  Wallet,
} from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';

interface AuthPageProps {
  theme: ThemeMode;
  isSupabaseConfigured: boolean;
  onToggleTheme: () => void;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<{ session: unknown | null }>;
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Email atau password salah. Silakan periksa kembali.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Silakan cek inbox email Anda (atau matikan Confirm email di Supabase Auth).';
  }
  if (lower.includes('user already registered')) {
    return 'Email ini sudah terdaftar. Silakan gunakan tab Masuk.';
  }
  if (lower.includes('password should be at least')) {
    return 'Password minimal 6 karakter.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Terlalu banyak percobaan. Silakan tunggu beberapa saat lalu coba lagi.';
  }
  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'Format email tidak valid.';
  }
  return message;
}

export function AuthPage({
  theme,
  isSupabaseConfigured,
  onToggleTheme,
  onSignIn,
  onSignUp,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError(null);
    setInfo(null);
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Email wajib diisi.');
      return;
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await onSignIn(cleanEmail, password);
      } else {
        const res = await onSignUp(cleanEmail, password);
        if (!res.session) {
          setInfo(
            'Pendaftaran berhasil! Silakan cek inbox email Anda untuk konfirmasi akun sebelum masuk.'
          );
          setMode('login');
          setPassword('');
          setConfirmPassword('');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses autentikasi.';
      setError(translateAuthError(msg));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col"
      style={{ background: 'var(--bg-body)', color: 'var(--text)' }}
    >
      {/* Top bar minimal */}
      <header className="w-full flex items-center justify-between px-5 sm:px-8 py-4">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-white text-sm"
            style={{ background: 'linear-gradient(135deg,#2563EB,#14B8A6)' }}
          >
            MF
          </div>
          <div>
            <div className="font-extrabold text-base leading-tight">MyFinance</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              M-Banking &amp; Portfolio
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="btn-secondary flex items-center gap-1.5"
          aria-label="Ganti tema"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </header>

      {/* Main centered layout */}
      <main className="flex-1 flex items-center justify-center px-4 pb-10 pt-2">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Left Hero Panel (Desktop) */}
          <div className="fv-debit hidden lg:flex flex-col justify-between p-8">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur">
                <ShieldCheck className="w-3.5 h-3.5" />
                Dilindungi Supabase Auth &amp; RLS
              </span>
              <h1 className="text-3xl font-extrabold leading-tight mt-5">
                Kelola Keuangan Pribadi &amp; Portofolio dalam Satu Tempat.
              </h1>
              <p className="text-sm opacity-90 mt-3 leading-relaxed">
                Pantau arus kas harian, anggaran bulanan, target tabungan, cicilan, hingga
                portofolio multi-aset secara aman — hanya Anda yang dapat mengakses data Anda.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 mt-8 relative z-10">
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/15 backdrop-blur">
                <Wallet className="w-5 h-5 shrink-0" />
                <div>
                  <div className="text-sm font-bold">Multi-Akun &amp; Mutasi Akurat</div>
                  <div className="text-xs opacity-85">
                    Bank, e-wallet, kas, sekuritas dengan saldo berjalan per transaksi.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/15 backdrop-blur">
                <CandlestickChart className="w-5 h-5 shrink-0" />
                <div>
                  <div className="text-sm font-bold">Portofolio &amp; Laporan 3 Tab</div>
                  <div className="text-xs opacity-85">
                    Saham IDX, reksa dana, SBN, emas, kripto, neraca &amp; ekspor CSV.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/15 backdrop-blur">
                <Lock className="w-5 h-5 shrink-0" />
                <div>
                  <div className="text-sm font-bold">Sinkronisasi Cloud Pribadi</div>
                  <div className="text-xs opacity-85">
                    Tersimpan terisolasi per akun dengan Row Level Security PostgreSQL.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Auth Form Card */}
          <div className="fv-card p-6 sm:p-8 flex flex-col justify-center">
            <div className="mb-5">
              <h2 className="text-2xl font-extrabold leading-tight">
                {mode === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun MyFinance'}
              </h2>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                {mode === 'login'
                  ? 'Masuk untuk membuka dasbor keuangan pribadi Anda.'
                  : 'Daftar gratis untuk mulai mencatat & menyinkronkan keuangan Anda.'}
              </p>
            </div>

            {!isSupabaseConfigured ? (
              <div className="p-4 rounded-2xl bg-amber-500/15 text-amber-500 flex flex-col gap-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CloudOff className="w-5 h-5 shrink-0" />
                  Supabase Belum Dikonfigurasi
                </div>
                <p className="leading-relaxed opacity-95">
                  Tambahkan <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code>{' '}
                  pada file <code>.env.local</code> (lokal) atau di{' '}
                  <b>Vercel → Project Settings → Environment Variables</b>, lalu muat ulang halaman
                  ini agar login &amp; pendaftaran aktif.
                </p>
              </div>
            ) : (
              <>
                {/* Mode switcher */}
                <div
                  className="grid grid-cols-2 gap-1 p-1 rounded-xl border mb-4"
                  style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
                >
                  <button
                    type="button"
                    className={`py-2 rounded-lg text-xs font-bold transition ${
                      mode === 'login' ? 'bg-blue-600 text-white shadow' : ''
                    }`}
                    style={mode === 'login' ? undefined : { color: 'var(--text-muted)' }}
                    onClick={() => switchMode('login')}
                  >
                    Masuk
                  </button>
                  <button
                    type="button"
                    className={`py-2 rounded-lg text-xs font-bold transition ${
                      mode === 'register' ? 'bg-blue-600 text-white shadow' : ''
                    }`}
                    style={mode === 'register' ? undefined : { color: 'var(--text-muted)' }}
                    onClick={() => switchMode('register')}
                  >
                    Daftar Akun
                  </button>
                </div>

                {error && (
                  <div className="mb-3 p-3 rounded-xl text-xs bg-rose-500/15 text-rose-500 font-medium leading-relaxed">
                    {error}
                  </div>
                )}
                {info && (
                  <div className="mb-3 p-3 rounded-xl text-xs bg-emerald-500/15 text-emerald-500 font-medium leading-relaxed">
                    {info}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                  <div>
                    <label
                      htmlFor="auth-email"
                      className="text-xs font-semibold block mb-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Email
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: 'var(--text-muted)' }}
                      />
                      <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        className="fv-input"
                        style={{ paddingLeft: '2.35rem' }}
                        placeholder="nama@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="text-xs font-semibold block mb-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock
                        className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: 'var(--text-muted)' }}
                      />
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        minLength={6}
                        className="fv-input"
                        style={{ paddingLeft: '2.35rem', paddingRight: '2.5rem' }}
                        placeholder="Minimal 6 karakter"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-slate-500/15"
                        style={{ color: 'var(--text-muted)' }}
                        aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {mode === 'register' && (
                    <div>
                      <label
                        htmlFor="auth-confirm"
                        className="text-xs font-semibold block mb-1"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Konfirmasi Password
                      </label>
                      <div className="relative">
                        <Lock
                          className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          style={{ color: 'var(--text-muted)' }}
                        />
                        <input
                          id="auth-confirm"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          minLength={6}
                          className="fv-input"
                          style={{ paddingLeft: '2.35rem' }}
                          placeholder="Ulangi password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary py-3 text-sm mt-1"
                  >
                    {submitting
                      ? 'Memproses…'
                      : mode === 'login'
                        ? 'Masuk ke MyFinance'
                        : 'Daftar & Mulai Sekarang'}
                  </button>
                </form>

                <p className="text-xs text-center mt-5" style={{ color: 'var(--text-muted)' }}>
                  {mode === 'login' ? (
                    <>
                      Belum punya akun?{' '}
                      <button
                        type="button"
                        className="font-bold text-blue-500 hover:underline"
                        onClick={() => switchMode('register')}
                      >
                        Daftar di sini
                      </button>
                    </>
                  ) : (
                    <>
                      Sudah punya akun?{' '}
                      <button
                        type="button"
                        className="font-bold text-blue-500 hover:underline"
                        onClick={() => switchMode('login')}
                      >
                        Masuk sekarang
                      </button>
                    </>
                  )}
                </p>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
