import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, CandlestickChart } from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Badge } from '../components/ui/Badge';
import type { ThemeMode } from '../hooks/useTheme';
import { calcMonthlyCashflow, calcTotals, getAccountName } from '../lib/finance';
import { formatRupiah } from '../lib/format';
import type { FinanceState, PageId, TransactionType } from '../types/finance';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

interface DashboardPageProps {
  state: FinanceState;
  theme: ThemeMode;
  onNavigate: (page: PageId) => void;
  onOpenTx: (type: TransactionType) => void;
}

export function DashboardPage({ state, theme, onNavigate, onOpenTx }: DashboardPageProps) {
  const t = calcTotals(state, 'month');
  const monthly = calcMonthlyCashflow(state);
  const pnlPct = t.totalCost > 0 ? ((t.totalPnl / t.totalCost) * 100).toFixed(1) : '0.0';
  const tickColor = theme === 'light' ? '#475569' : '#94A3B8';
  const gridColor = theme === 'light' ? 'rgba(15,23,42,0.08)' : 'rgba(148,163,184,0.12)';

  const recent = state.transactions
    .filter((tx) => !tx.deletedAt)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .slice(0, 6);

  const cashflowData = {
    labels: monthly.length > 0 ? monthly.map((m) => m.label) : ['Belum ada data'],
    datasets: [
      {
        label: 'Pemasukan',
        data: monthly.length > 0 ? monthly.map((m) => m.income) : [0],
        backgroundColor: '#22C55E',
        borderRadius: 8,
      },
      {
        label: 'Pengeluaran',
        data: monthly.length > 0 ? monthly.map((m) => m.expense) : [0],
        backgroundColor: '#EF4444',
        borderRadius: 8,
      },
    ],
  };

  const allocData = {
    labels: ['Aset Likuid', 'Portofolio', 'Liabilitas'],
    datasets: [
      {
        data: [
          Math.max(0, t.totalLiquid),
          Math.max(0, t.totalPortfolio),
          Math.max(0, t.totalLiabilities),
        ],
        backgroundColor: ['#22C55E', '#3B82F6', '#EF4444'],
        borderWidth: 0,
      },
    ],
  };

  const scoreColor =
    t.healthScore >= 75 ? '#22C55E' : t.healthScore >= 55 ? '#F59E0B' : '#EF4444';

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Debit Card Net Worth */}
        <div className="fv-debit lg:col-span-2 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-2 relative z-10">
            <div>
              <div className="text-xs uppercase tracking-widest opacity-80">
                Total Kekayaan Bersih (Net Worth)
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tabular mt-1">
                {formatRupiah(t.netWorth, state.masked)}
              </div>
              <div className="text-xs mt-1.5 opacity-90">
                Aset Likuid + Portofolio Investasi − Liabilitas
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur shrink-0">
              IDR • Multi-Asset
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 relative z-10">
            <button
              type="button"
              className="py-2.5 px-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              onClick={() => onOpenTx('TRANSFER')}
            >
              <ArrowLeftRight className="w-4 h-4" />
              Transfer
            </button>
            <button
              type="button"
              className="py-2.5 px-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              onClick={() => onOpenTx('INCOME')}
            >
              <ArrowDownLeft className="w-4 h-4" />
              Masuk
            </button>
            <button
              type="button"
              className="py-2.5 px-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              onClick={() => onOpenTx('EXPENSE')}
            >
              <ArrowUpRight className="w-4 h-4" />
              Keluar
            </button>
            <button
              type="button"
              className="py-2.5 px-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              onClick={() => onNavigate('portfolio')}
            >
              <CandlestickChart className="w-4 h-4" />
              Investasi
            </button>
          </div>
        </div>

        {/* Financial Health Score */}
        <div className="fv-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-bold">Financial Health Score</div>
            <Badge variant="green">Streak {state.streakDays} Hari</Badge>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 flex-shrink-0">
              <svg width="80" height="80" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  stroke="var(--bg-elevated)"
                  strokeWidth="8"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  stroke={scoreColor}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="201.06"
                  strokeDashoffset={String(201.06 * (1 - t.healthScore / 100))}
                  transform="rotate(-90 40 40)"
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center font-extrabold text-lg tabular">
                {t.healthScore}
              </div>
            </div>
            <div>
              <div className="font-bold" style={{ color: scoreColor }}>
                {t.healthLabel}
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Berdasarkan rasio tabungan, beban utang &amp; arus kas bulan aktif.
              </div>
            </div>
          </div>
          <div
            className="text-xs p-2.5 rounded-xl"
            style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}
          >
            {t.savingRate >= 20
              ? `Rasio tabungan ${t.savingRate.toFixed(1)}% sangat sehat (≥20%). Pertahankan ritme investasi rutin.`
              : `Rasio tabungan ${t.savingRate.toFixed(1)}%. Pertimbangkan menekan pos belanja non-esensial.`}
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="fv-card">
          <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Aset Likuid (Kas/Bank)
          </div>
          <div className="text-xl font-extrabold tabular mt-1">
            {formatRupiah(t.totalLiquid, state.masked)}
          </div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
            {state.accounts.length} akun aktif
          </div>
        </div>

        <div className="fv-card">
          <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Nilai Portofolio Investasi
          </div>
          <div className="text-xl font-extrabold tabular text-blue-500 mt-1">
            {formatRupiah(t.totalPortfolio, state.masked)}
          </div>
          <div className="text-[11px] mt-1 font-semibold">
            P&amp;L:{' '}
            <span className={t.totalPnl >= 0 ? 'text-emerald-500' : 'text-rose-500'}>
              {t.totalPnl >= 0 ? '+' : ''}
              {formatRupiah(t.totalPnl, state.masked)} ({pnlPct}%)
            </span>
          </div>
        </div>

        <div className="fv-card">
          <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Total Liabilitas / Utang
          </div>
          <div className="text-xl font-extrabold tabular text-rose-500 mt-1">
            {formatRupiah(t.totalLiabilities, state.masked)}
          </div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
            Debt-to-Asset: {t.debtRatio.toFixed(1)}%
          </div>
        </div>

        <div className="fv-card">
          <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Surplus Bulan Ini
          </div>
          <div
            className={`text-xl font-extrabold tabular mt-1 ${
              t.surplus >= 0 ? 'text-emerald-500' : 'text-rose-500'
            }`}
          >
            {formatRupiah(t.surplus, state.masked)}
          </div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
            Saving rate: {t.savingRate.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="fv-card lg:col-span-2">
          <div className="mb-3">
            <h2 className="font-bold text-sm">Arus Kas: Pemasukan vs Pengeluaran</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Dihitung otomatis dari mutasi aktual (transfer internal dipisahkan)
            </p>
          </div>
          <div style={{ height: 255 }}>
            <Bar
              data={cashflowData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: tickColor } } },
                scales: {
                  x: { ticks: { color: tickColor }, grid: { color: gridColor } },
                  y: { ticks: { color: tickColor }, grid: { color: gridColor } },
                },
              }}
            />
          </div>
        </div>

        <div className="fv-card">
          <div className="mb-3">
            <h2 className="font-bold text-sm">Alokasi Aset vs Liabilitas</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Komposisi kekayaan bersih saat ini
            </p>
          </div>
          <div style={{ height: 255 }}>
            <Doughnut
              data={allocData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom', labels: { color: tickColor } },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="fv-card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-sm">Mutasi Terbaru (Gaya Rekening Koran)</h2>
          <button
            type="button"
            className="text-xs font-semibold text-blue-500 hover:underline"
            onClick={() => onNavigate('transactions')}
          >
            Lihat Semua →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full fv-table">
            <thead>
              <tr>
                <th>Tanggal / Ref</th>
                <th>Merchant / Deskripsi</th>
                <th>Akun</th>
                <th>Tipe</th>
                <th style={{ textAlign: 'right' }}>Nominal</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-xs" style={{ color: 'var(--text-muted)' }}>
                    Belum ada mutasi tercatat.
                  </td>
                </tr>
              ) : (
                recent.map((tx) => {
                  const variant =
                    tx.type === 'INCOME' ? 'green' : tx.type === 'TRANSFER' ? 'blue' : 'red';
                  const textColor =
                    tx.type === 'INCOME'
                      ? 'text-emerald-500'
                      : tx.type === 'TRANSFER'
                        ? 'text-blue-500'
                        : 'text-rose-500';
                  const prefix = tx.type === 'INCOME' ? '+' : tx.type === 'TRANSFER' ? '' : '-';
                  return (
                    <tr key={tx.id}>
                      <td>
                        <div className="font-semibold tabular">{tx.date}</div>
                        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {tx.ref || '-'}
                        </div>
                      </td>
                      <td>
                        <div className="font-semibold">{tx.description}</div>
                        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {tx.category}
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>
                        {tx.type === 'TRANSFER'
                          ? `${getAccountName(state, tx.accountId)} → ${getAccountName(
                              state,
                              tx.destinationAccountId
                            )}`
                          : getAccountName(state, tx.accountId)}
                      </td>
                      <td>
                        <Badge variant={variant}>{tx.type}</Badge>
                      </td>
                      <td style={{ textAlign: 'right' }} className={`font-bold tabular ${textColor}`}>
                        {prefix}
                        {formatRupiah(tx.amount, state.masked)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
