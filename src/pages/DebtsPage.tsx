import { Pencil, Trash2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { formatRupiah } from '../lib/format';
import type { Debt, FinanceState } from '../types/finance';

interface DebtsPageProps {
  state: FinanceState;
  onAdd: () => void;
  onEdit: (debt: Debt) => void;
  onDelete: (id: string) => void;
  onPayDebt: (debtId: string) => void;
}

export function DebtsPage({ state, onAdd, onEdit, onDelete, onPayDebt }: DebtsPageProps) {
  return (
    <div className="fv-card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-bold text-base">Tracker Cicilan, Utang &amp; Kartu Kredit</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Pantau sisa pokok, tenor, cicilan bulanan, dan catat pembayaran yang langsung mengurangi saldo utang.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={onAdd}>
          + Tambah Cicilan
        </button>
      </div>

      {state.debts.length === 0 ? (
        <div className="text-center py-8 text-xs" style={{ color: 'var(--text-muted)' }}>
          Tidak ada cicilan atau utang aktif.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.debts.map((d) => {
            const paid = Math.max(0, d.original - d.remaining);
            const pct = d.original > 0 ? Math.min(100, Math.round((paid / d.original) * 100)) : 0;
            const isPaidOff = d.remaining <= 0;

            return (
              <div
                key={d.id}
                className="p-4 rounded-2xl border flex flex-col gap-2"
                style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
              >
                <div className="flex justify-between items-center gap-2">
                  <span className="font-bold">{d.name}</span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={isPaidOff ? 'green' : 'amber'}>
                      {isPaidOff ? 'Lunas' : d.tenor}
                    </Badge>
                    <button
                      type="button"
                      className="p-1 rounded-lg hover:bg-slate-500/15"
                      onClick={() => onEdit(d)}
                      aria-label={`Edit ${d.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      className="p-1 rounded-lg hover:bg-rose-500/15 text-rose-500"
                      onClick={() => onDelete(d.id)}
                      aria-label={`Hapus ${d.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div
                  className={`text-lg font-extrabold tabular ${
                    isPaidOff ? 'text-emerald-500' : 'text-rose-500'
                  }`}
                >
                  Sisa: {formatRupiah(d.remaining, state.masked)}
                </div>
                <div className="text-xs tabular" style={{ color: 'var(--text-muted)' }}>
                  Cicilan: {formatRupiah(d.monthly, state.masked)} • Lunas {pct}%
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${pct}%`, background: isPaidOff ? '#22C55E' : '#3B82F6' }}
                  />
                </div>
                {!isPaidOff && (
                  <div className="mt-1">
                    <button
                      type="button"
                      className="btn-primary py-1.5 px-3"
                      onClick={() => onPayDebt(d.id)}
                    >
                      Catat Pembayaran
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
