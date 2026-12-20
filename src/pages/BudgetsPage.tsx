import { Pencil, Trash2 } from 'lucide-react';
import { filterTransactionsByPeriod } from '../lib/finance';
import { formatRupiah } from '../lib/format';
import type { Budget, FinanceState } from '../types/finance';

interface BudgetsPageProps {
  state: FinanceState;
  onAdd: () => void;
  onEdit: (budget: Budget) => void;
  onDelete: (id: string) => void;
}

export function BudgetsPage({ state, onAdd, onEdit, onDelete }: BudgetsPageProps) {
  const monthTx = filterTransactionsByPeriod(state.transactions, 'month').filter(
    (t) => t.type === 'EXPENSE'
  );

  return (
    <div className="fv-card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-bold text-base">Anggaran Bulanan per Kategori</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Realisasi bulan aktif. Indikator Aman (&lt;80%), Waspada (80–99%), dan Over-Budget (≥100%).
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={onAdd}>
          + Tambah Anggaran
        </button>
      </div>

      {state.budgets.length === 0 ? (
        <div className="text-center py-8 text-xs" style={{ color: 'var(--text-muted)' }}>
          Belum ada anggaran. Tambahkan batas bulanan untuk memantau pengeluaran.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.budgets.map((b) => {
            const spent = monthTx
              .filter((t) => t.category === b.category)
              .reduce((sum, t) => sum + Number(t.amount), 0);
            const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
            const color = pct >= 100 ? '#EF4444' : pct >= 80 ? '#F59E0B' : '#22C55E';
            const status = pct >= 100 ? 'Over-Budget' : pct >= 80 ? 'Waspada' : 'Aman';

            return (
              <div
                key={b.id}
                className="p-4 rounded-2xl border"
                style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
              >
                <div className="flex justify-between items-center gap-2 mb-2">
                  <div className="font-bold text-sm">{b.category}</div>
                  <div className="flex items-center gap-2">
                    <span
                      className="fv-badge"
                      style={{ color, background: `${color}22` }}
                    >
                      {status} ({pct}%)
                    </span>
                    <button
                      type="button"
                      className="p-1 rounded-lg hover:bg-slate-500/15"
                      onClick={() => onEdit(b)}
                      aria-label={`Edit ${b.category}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      className="p-1 rounded-lg hover:bg-rose-500/15 text-rose-500"
                      onClick={() => onDelete(b.id)}
                      aria-label={`Hapus ${b.category}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="tabular">
                    Terpakai: <b>{formatRupiah(spent, state.masked)}</b>
                  </span>
                  <span className="tabular" style={{ color: 'var(--text-muted)' }}>
                    Batas: {formatRupiah(b.limit, state.masked)}
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(100, pct)}%`, background: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
