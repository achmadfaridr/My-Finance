import { useState } from 'react';
import { Badge } from '../components/ui/Badge';
import {
  calcTotals,
  filterTransactionsByPeriod,
  PERIOD_LABELS,
} from '../lib/finance';
import { downloadFile, escapeCsvCell, formatRupiah } from '../lib/format';
import type { FinanceState, ReportPeriod, ReportTab } from '../types/finance';

interface ReportsPageProps {
  state: FinanceState;
  onToast: (msg: string) => void;
}

export function ReportsPage({ state, onToast }: ReportsPageProps) {
  const [period, setPeriod] = useState<ReportPeriod>('month');
  const [tab, setTab] = useState<ReportTab>('cashflow');

  const t = calcTotals(state, period);
  const scopedExpenseTx = filterTransactionsByPeriod(state.transactions, period).filter(
    (tx) => tx.type === 'EXPENSE'
  );

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      ['Periode', PERIOD_LABELS[period]],
      ['Komponen', 'Nominal (IDR)'],
      ['Aset Likuid', Math.round(t.totalLiquid)],
      ['Portofolio Investasi', Math.round(t.totalPortfolio)],
      ['Liabilitas', Math.round(t.totalLiabilities)],
      ['Net Worth', Math.round(t.netWorth)],
      ['Pemasukan', Math.round(t.income)],
      ['Pengeluaran & Cicilan', Math.round(t.expense)],
      ['Surplus Bersih', Math.round(t.surplus)],
      ['Saving Rate (%)', t.savingRate.toFixed(1)],
    ];
    const csv = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n');
    downloadFile(csv, `myfinance-laporan-${tab}-${period}.csv`, 'text/csv;charset=utf-8;');
    onToast('CSV laporan berhasil diunduh.');
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base">Laporan Keuangan Terpadu</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Periode aktif: {PERIOD_LABELS[period]}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <select
            className="fv-input"
            style={{ width: 'auto' }}
            value={period}
            onChange={(e) => setPeriod(e.target.value as ReportPeriod)}
          >
            <option value="month">Bulan Ini</option>
            <option value="prev_month">Bulan Lalu</option>
            <option value="quarter">Kuartal Ini</option>
            <option value="year">Tahun Ini</option>
            <option value="all">Semua Periode</option>
          </select>
          <button type="button" className="btn-primary" onClick={exportCsv}>
            Ekspor CSV
          </button>
        </div>
      </div>

      {/* Smart Summary */}
      <div className="fv-card">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
          <div className="font-bold text-sm text-blue-500">Smart Summary Otomatis</div>
          <Badge variant={t.savingRate >= 20 ? 'green' : 'amber'}>
            Saving Rate: {t.savingRate.toFixed(1)}%
          </Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl" style={{ background: 'var(--bg-elevated)' }}>
            Pemasukan:
            <b className="tabular text-emerald-500 block text-base mt-0.5">
              {formatRupiah(t.income, state.masked)}
            </b>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'var(--bg-elevated)' }}>
            Pengeluaran:
            <b className="tabular text-rose-500 block text-base mt-0.5">
              {formatRupiah(t.expense, state.masked)}
            </b>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'var(--bg-elevated)' }}>
            Surplus Bersih:
            <b
              className={`tabular block text-base mt-0.5 ${
                t.surplus >= 0 ? 'text-blue-500' : 'text-rose-500'
              }`}
            >
              {formatRupiah(t.surplus, state.masked)}
            </b>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        className="flex gap-2 flex-wrap p-1.5 rounded-2xl border"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
      >
        {(
          [
            ['cashflow', 'Arus Kas'],
            ['balance', 'Posisi Keuangan (Neraca)'],
            ['budget', 'Budget vs. Actual'],
          ] as [ReportTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`fv-nav-item ${tab === id ? 'active' : ''}`}
            style={{ width: 'auto' }}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'cashflow' && (
        <div className="fv-card">
          <h3 className="font-bold text-sm mb-3">
            Laporan Arus Kas — {PERIOD_LABELS[period]} (Transfer Terpisah)
          </h3>
          <div
            className="flex justify-between py-2.5 border-b text-sm"
            style={{ borderColor: 'var(--border)' }}
          >
            <span>Total Pemasukan Operasi</span>
            <span className="tabular font-bold text-emerald-500">
              {formatRupiah(t.income, state.masked)}
            </span>
          </div>
          <div
            className="flex justify-between py-2.5 border-b text-sm"
            style={{ borderColor: 'var(--border)' }}
          >
            <span>Total Pengeluaran &amp; Cicilan</span>
            <span className="tabular font-bold text-rose-500">
              {formatRupiah(t.expense, state.masked)}
            </span>
          </div>
          <div className="flex justify-between py-2.5 text-sm font-extrabold">
            <span>Surplus / Defisit Bersih</span>
            <span className={`tabular ${t.surplus >= 0 ? 'text-blue-500' : 'text-rose-500'}`}>
              {formatRupiah(t.surplus, state.masked)}
            </span>
          </div>
        </div>
      )}

      {tab === 'balance' && (
        <div className="fv-card">
          <h3 className="font-bold text-sm mb-3">Posisi Keuangan (Neraca)</h3>
          <div
            className="flex justify-between py-2.5 border-b text-sm"
            style={{ borderColor: 'var(--border)' }}
          >
            <span>Aset Likuid (Kas/Bank/E-Wallet/RDN)</span>
            <span className="tabular font-bold">{formatRupiah(t.totalLiquid, state.masked)}</span>
          </div>
          <div
            className="flex justify-between py-2.5 border-b text-sm"
            style={{ borderColor: 'var(--border)' }}
          >
            <span>Aset Investasi &amp; Portofolio</span>
            <span className="tabular font-bold text-blue-500">
              {formatRupiah(t.totalPortfolio, state.masked)}
            </span>
          </div>
          <div
            className="flex justify-between py-2.5 border-b text-sm"
            style={{ borderColor: 'var(--border)' }}
          >
            <span>Total Liabilitas / Utang</span>
            <span className="tabular font-bold text-rose-500">
              -{formatRupiah(t.totalLiabilities, state.masked)}
            </span>
          </div>
          <div className="flex justify-between py-2.5 text-sm font-extrabold">
            <span>Kekayaan Bersih (Net Worth)</span>
            <span className="tabular text-emerald-500">
              {formatRupiah(t.netWorth, state.masked)}
            </span>
          </div>
        </div>
      )}

      {tab === 'budget' && (
        <div className="fv-card">
          <h3 className="font-bold text-sm mb-3">
            Budget vs. Actual — {PERIOD_LABELS[period]}
          </h3>
          {state.budgets.length === 0 ? (
            <div className="text-xs py-4" style={{ color: 'var(--text-muted)' }}>
              Belum ada anggaran kategori yang ditetapkan.
            </div>
          ) : (
            state.budgets.map((b) => {
              const spent = scopedExpenseTx
                .filter((tx) => tx.category === b.category)
                .reduce((sum, tx) => sum + Number(tx.amount), 0);
              const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
              return (
                <div
                  key={b.id}
                  className="flex justify-between py-2.5 border-b text-sm last:border-b-0"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span>{b.category}</span>
                  <span className="tabular">
                    {formatRupiah(spent, state.masked)} / {formatRupiah(b.limit, state.masked)}{' '}
                    <b
                      className={
                        pct >= 100
                          ? 'text-rose-500'
                          : pct >= 80
                            ? 'text-amber-500'
                            : 'text-emerald-500'
                      }
                    >
                      ({pct}%)
                    </b>
                  </span>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
