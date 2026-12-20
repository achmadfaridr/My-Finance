import { Pencil, Trash2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { calcTotals } from '../lib/finance';
import { formatRupiah } from '../lib/format';
import type { FinanceState, Holding } from '../types/finance';

interface PortfolioPageProps {
  state: FinanceState;
  onAdd: () => void;
  onEdit: (holding: Holding) => void;
  onDelete: (id: string) => void;
}

export function PortfolioPage({ state, onAdd, onEdit, onDelete }: PortfolioPageProps) {
  const t = calcTotals(state, 'all');
  const totalPct = t.totalCost > 0 ? ((t.totalPnl / t.totalCost) * 100).toFixed(2) : '0.00';

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="fv-card">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Total Nilai Pasar
          </div>
          <div className="text-xl font-extrabold tabular text-blue-500 mt-1">
            {formatRupiah(t.totalPortfolio, state.masked)}
          </div>
        </div>
        <div className="fv-card">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Unrealized P&amp;L
          </div>
          <div
            className={`text-xl font-extrabold tabular mt-1 ${
              t.totalPnl >= 0 ? 'text-emerald-500' : 'text-rose-500'
            }`}
          >
            {t.totalPnl >= 0 ? '+' : ''}
            {formatRupiah(t.totalPnl, state.masked)} ({totalPct}%)
          </div>
        </div>
        <div className="fv-card">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Dividen / Kupon Diterima
          </div>
          <div className="text-xl font-extrabold tabular text-emerald-500 mt-1">
            {formatRupiah(t.totalYield, state.masked)}
          </div>
        </div>
      </div>

      <div className="fv-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-bold text-base">Holding Investasi &amp; Aset Riil</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Saham IDX, Reksa Dana, SBN, Kripto, Emas, Deposito &amp; Aset Riil dengan Average Cost Basis &amp; Unrealized P&amp;L.
            </p>
          </div>
          <button type="button" className="btn-primary" onClick={onAdd}>
            + Tambah / Beli Aset
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full fv-table">
            <thead>
              <tr>
                <th>Ticker / Nama Aset</th>
                <th>Kelas</th>
                <th style={{ textAlign: 'right' }}>Unit</th>
                <th style={{ textAlign: 'right' }}>Avg Cost</th>
                <th style={{ textAlign: 'right' }}>Harga Kini</th>
                <th style={{ textAlign: 'right' }}>Nilai Pasar</th>
                <th style={{ textAlign: 'right' }}>Unrealized P&amp;L</th>
                <th style={{ textAlign: 'right' }}>Yield / Dividen</th>
                <th style={{ textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {state.holdings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-6 text-xs" style={{ color: 'var(--text-muted)' }}>
                    Belum ada holding investasi.
                  </td>
                </tr>
              ) : (
                state.holdings.map((h) => {
                  const marketValue = h.units * h.currentPrice;
                  const costBasis = h.units * h.avgCost;
                  const pnl = marketValue - costBasis;
                  const pct = costBasis > 0 ? ((pnl / costBasis) * 100).toFixed(1) : '0.0';
                  return (
                    <tr key={h.id}>
                      <td>
                        <div className="font-bold">{h.ticker}</div>
                        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {h.name}
                        </div>
                      </td>
                      <td>
                        <Badge variant="blue">{h.assetClass}</Badge>
                      </td>
                      <td style={{ textAlign: 'right' }} className="tabular">
                        {h.units}
                      </td>
                      <td style={{ textAlign: 'right' }} className="tabular">
                        {formatRupiah(h.avgCost, state.masked)}
                      </td>
                      <td style={{ textAlign: 'right' }} className="tabular">
                        {formatRupiah(h.currentPrice, state.masked)}
                      </td>
                      <td style={{ textAlign: 'right' }} className="tabular font-bold">
                        {formatRupiah(marketValue, state.masked)}
                      </td>
                      <td
                        style={{ textAlign: 'right' }}
                        className={`tabular font-semibold ${
                          pnl >= 0 ? 'text-emerald-500' : 'text-rose-500'
                        }`}
                      >
                        {pnl >= 0 ? '+' : ''}
                        {formatRupiah(pnl, state.masked)} ({pct}%)
                      </td>
                      <td style={{ textAlign: 'right' }} className="tabular text-emerald-500">
                        {formatRupiah(h.yieldReceived || 0, state.masked)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            className="p-1.5 rounded-lg hover:bg-slate-500/15"
                            onClick={() => onEdit(h)}
                            aria-label={`Edit ${h.ticker}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-500"
                            onClick={() => onDelete(h.id)}
                            aria-label={`Hapus ${h.ticker}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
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
