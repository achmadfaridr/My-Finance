# MyFinance — Catatan Keuangan Pribadi & Portofolio Investasi

Aplikasi web manajemen keuangan pribadi bergaya M-Banking yang dibangun dengan **Vite + React + TypeScript + Tailwind CSS**, siap dihubungkan ke **Supabase** (Auth + PostgreSQL + RLS) dan di-deploy ke **Vercel**.

> Catatan: Versi prototipe satu-file HTML sebelumnya disimpan aman di folder `legacy/`.

## Fitur Utama

- **Dasbor**: Kartu Net Worth, Financial Health Score, 4 KPI utama, grafik arus kas bulanan (dihitung dari mutasi asli), alokasi aset vs liabilitas, dan mutasi terbaru.
- **Mutasi Rekening**: Pencarian, filter akun/tipe, **saldo berjalan (running balance) akurat per baris**, status rekonsiliasi, dan arsip soft-delete (pulihkan / hapus permanen).
- **Akun & Kantong**: Multi-akun (Bank, Tabungan, E-Wallet, Kas Tunai, Sekuritas, Crypto Custody, Kartu Kredit) dengan CRUD penuh.
- **Anggaran**: Batas anggaran bulanan per kategori dengan indikator Aman, Waspada, dan Over-Budget.
- **Target Tabungan**: Target & kontribusi cepat + jadwal proyeksi step-up 5 tahun Dana DP Rumah.
- **Cicilan & Utang**: Tracker cicilan dengan pembayaran yang langsung mengurangi sisa pokok utang.
- **Portofolio & Aset**: Saham IDX, Reksa Dana, SBN, Logam Mulia, Kripto, Deposito & Aset Riil dengan Average Cost, Unrealized P&L, dan Yield/Dividen.
- **Laporan 3 Tab**: Arus Kas, Neraca, Budget vs Actual dengan filter periode aktif, Smart Summary, dan ekspor CSV.
- **Rekonsiliasi Saldo**: Penyesuaian saldo sistem vs mutasi bank aktual (`CREATE_TRANSACTION` / `UPDATE_OPENING_BALANCE`) lengkap dengan riwayat.
- **Activity Log**: Audit trail seluruh perubahan + ekspor CSV.
- **Pengaturan**: Status koneksi & sinkronisasi Supabase, Export/Import Backup JSON, Reset Data Demo, dan Mode Kosong.
- **Dual Mode**: Tetap bisa dipakai secara lokal (`localStorage`) sebelum Supabase dikonfigurasi, dan otomatis sinkron ke cloud setelah login.

## Struktur Folder

```text
├── public/
│   └── favicon.svg
├── supabase/
│   └── schema.sql          # Skema tabel PostgreSQL + index + trigger + RLS
├── src/
│   ├── components/
│   │   ├── layout/         # Sidebar & Topbar
│   │   ├── modals/         # Transaction, Account, Asset, Budget, Goal, Debt, Auth
│   │   └── ui/             # Badge & Toast
│   ├── hooks/              # useAuth & useTheme
│   ├── lib/                # supabase client, format, finance engine, seed
│   ├── pages/              # 11 halaman aplikasi
│   ├── services/           # financeRepository (localStorage + Supabase sync)
│   └── types/              # Tipe TypeScript
├── legacy/                 # Arsip HTML prototipe awal
├── .env.example
└── vercel.json
```

## 1. Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka URL lokal yang ditampilkan Vite (biasanya `http://localhost:5173`). Tanpa `.env.local`, aplikasi berjalan dalam **Mode Lokal** dengan data demo.

## 2. Konfigurasi Supabase

1. Buat project baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka **SQL Editor** → salin dan jalankan seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql).
   - Script ini membuat semua tabel (`user_preferences`, `accounts`, `transactions`, `budgets`, `goals`, `debts`, `holdings`, `reconciliations`, `activity_logs`) lengkap dengan **Row Level Security (RLS)** sehingga setiap pengguna hanya bisa mengakses datanya sendiri.
3. Buka **Project Settings → API** dan salin:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon public key** (`VITE_SUPABASE_ANON_KEY`)
4. Salin `.env.example` menjadi `.env.local`, lalu isi kedua nilai tersebut:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```
5. (Opsional saat testing) Di **Authentication → Providers → Email**, Anda dapat mematikan *Confirm email* sementara agar akun baru bisa langsung login tanpa verifikasi email.
6. Di **Authentication → URL Configuration**, tambahkan URL produksi Vercel Anda (mis. `https://myfinance.vercel.app`) ke **Site URL** dan **Redirect URLs**.
7. Restart server dev (`npm run dev`), lalu klik tombol **Masuk** di kanan atas aplikasi untuk membuat akun dan menyinkronkan data ke cloud.

## 3. Konfigurasi & Deploy ke Vercel

1. Push folder proyek ini ke repository GitHub/GitLab/Bitbucket Anda.
2. Buka [Vercel Dashboard](https://vercel.com/new) → **Import** repository tersebut.
3. Vercel akan otomatis mendeteksi konfigurasi dari `vercel.json`:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Di bagian **Environment Variables**, tambahkan:
   - `VITE_SUPABASE_URL` = URL project Supabase Anda
   - `VITE_SUPABASE_ANON_KEY` = anon public key Supabase Anda
5. Klik **Deploy**. Setelah selesai, kembali ke Supabase **Authentication → URL Configuration** dan daftarkan domain Vercel Anda.

## Perbaikan Utama dari Prototipe Awal

- Arsitektur modular TypeScript (bukan lagi 1 file HTML 1.326 baris).
- Menambahkan CRUD penuh untuk Akun, Anggaran, Target Tabungan, Cicilan, dan Portofolio.
- Memperbaiki perhitungan **Saldo Berjalan (Running Balance)** per baris transaksi.
- Menghapus angka hardcoded pada grafik arus kas dashboard (kini dihitung dari transaksi aktual).
- Menghubungkan filter periode pada halaman Laporan 3 Tab.
- Pembayaran cicilan (`DEBT_PAYMENT`) kini otomatis mengurangi sisa pokok utang terkait.
- Menambahkan fitur **Import Backup JSON**, autentikasi Supabase, sinkronisasi cloud, dan `vercel.json`.
- Memperbaiki branding logo `FV` → `MF` dan typo baris baru pada `<title>`.
