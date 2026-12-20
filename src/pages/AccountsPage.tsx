import { Pencil, Trash2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { calcAccountBalance } from '../lib/finance';
import { formatRupiah } from '../lib/format';
import { ACCOUNT_TYPE_LABELS, type Account, type FinanceState } from '../types/finance';

interface AccountsPageProps {
  state: FinanceState;
  onAdd: () => void;
  onEdit: (account: Account) => void;
  onDelete: (id: string) => void;
}

export function AccountsPage({ state, onAdd, onEdit, onDelete }: AccountsPageProps) {
  return (
    <div className="fv-card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-bold text-base">Multi-Akun &amp; Kantong</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Rekening Bank, Tabungan, E-Wallet, Kas Tunai, Sekuritas, Crypto Custody, dan Kartu Kredit.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={onAdd}>
          + Tambah Akun
        </button>
      </div>

      {state.accounts.length === 0 ? (
        <div className="text-center py-8 text-xs" style={{ color: 'var(--text-muted)' }}>
          Belum ada akun. Klik &ldquo;+ Tambah Akun&rdquo; untuk memulai.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.accounts.map((acc) => {
            const balance = calcAccountBalance(state, acc.id);
            return (
              <div
                key={acc.id}
                className="p-4 rounded-2xl border flex flex-col justify-between gap-3"
                style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="blue">{ACCOUNT_TYPE_LABELS[acc.type] ?? acc.type}</Badge>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      className="p-1.5 rounded-lg hover:bg-slate-500/15"
                      onClick={() => onEdit(acc)}
                      aria-label={`Edit ${acc.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-500"
                      onClick={() => onDelete(acc.id)}
                      aria-label={`Hapus ${acc.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div>
                  <div className="font-bold text-base">{acc.name}</div>
                  <div
                    className={`text-xl font-extrabold tabular mt-1 ${
                      balance >= 0 ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {formatRupiah(balance, state.masked)}
                  </div>
                </div>
                <div className="text-[11px] tabular" style={{ color: 'var(--text-muted)' }}>
                  Saldo awal: {formatRupiah(acc.openingBalance, state.masked)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
