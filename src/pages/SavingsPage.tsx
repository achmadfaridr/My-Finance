import { Pencil, Trash2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { formatRupiah } from '../lib/format';
import type { FinanceState, SavingsGoal } from '../types/finance';

interface SavingsPageProps {
  state: FinanceState;
  onAdd: () => void;
  onEdit: (goal: SavingsGoal) => void;
  onDelete: (id: string) => void;
  onContribute: (id: string, amount: number) => void;
}

export function SavingsPage({
  state,
  onAdd,
  onEdit,
  onDelete,
  onContribute,
}: SavingsPageProps) {
  const stepUpRows = (() => {
    let monthly = 1000000;
    let cumulative = 0;
    return [1, 2, 3, 4, 5].map((year) => {
      const yearly = monthly * 12;
      cumulative += yearly;
      const row = { year, monthly, yearly, cumulative };
      monthly = Math.round(monthly * 1.2);
      return row;
    });
  })();

  return (
    <div className="flex flex-col gap-4">
      <div className="fv-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-bold text-base">Target Tabungan &amp; Dana DP Rumah (3–5 Tahun)</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Step-up tabungan tahunan mulai dari Rp 1.000.000/bulan (+20%/tahun).
            </p>
          </div>
          <button type="button" className="btn-primary" onClick={onAdd}>
            + Tambah Target
          </button>
        </div>

        {state.goals.length === 0 ? (
          <div className="text-center py-8 text-xs" style={{ color: 'var(--text-muted)' }}>
            Belum ada target tabungan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.goals.map((g) => {
              const pct = g.target > 0 ? Math.min(100, Math.round((g.current / g.target) * 100)) : 0;
              return (
                <div
                  key={g.id}
                  className="p-4 rounded-2xl border"
                  style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
                >
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-bold">{g.name}</span>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="green">{pct}%</Badge>
                      <button
                        type="button"
                        className="p-1 rounded-lg hover:bg-slate-500/15"
                        onClick={() => onEdit(g)}
                        aria-label={`Edit ${g.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        className="p-1 rounded-lg hover:bg-rose-500/15 text-rose-500"
                        onClick={() => onDelete(g.id)}
                        aria-label={`Hapus ${g.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-xs tabular mt-1 mb-2" style={{ color: 'var(--text-muted)' }}>
                    {formatRupiah(g.current, state.masked)} / {formatRupiah(g.target, state.masked)}
                  </div>
                  <div className="progress-track mb-3">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: '#22C55E' }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn-primary py-1.5 px-3"
                      onClick={() => onContribute(g.id, 500000)}
                    >
                      + Rp 500 rb
                    </button>
                    <button
                      type="button"
                      className="btn-primary py-1.5 px-3"
                      onClick={() => onContribute(g.id, 1000000)}
                    >
                      + Rp 1 jt
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="fv-card">
        <h3 className="font-bold text-sm mb-3">Jadwal Proyeksi Step-Up 5 Tahun — Dana DP Rumah</h3>
        <div className="overflow-x-auto">
          <table className="w-full fv-table">
            <thead>
              <tr>
                <th>Tahun</th>
                <th>Setoran/Bulan</th>
                <th>Total Setoran/Tahun</th>
                <th>Akumulasi</th>
              </tr>
            </thead>
            <tbody>
              {stepUpRows.map((row) => (
                <tr key={row.year}>
                  <td className="font-semibold">Tahun ke-{row.year}</td>
                  <td className="tabular">{formatRupiah(row.monthly, state.masked)}</td>
                  <td className="tabular">{formatRupiah(row.yearly, state.masked)}</td>
                  <td className="tabular font-bold text-emerald-500">
                    {formatRupiah(row.cumulative, state.masked)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
