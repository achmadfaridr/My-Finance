import { useMemo, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { calcRunningBalances, getAccountName } from '../lib/finance';
import { formatRupiah } from '../lib/format';
import type { FinanceState, TransactionType } from '../types/finance';

interface TransactionsPageProps {
  state: FinanceState;
  onOpenTx: (type: TransactionType) => void;
  onSoftDelete: (id: string) => void;
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
}

export function TransactionsPage({
  state,
  onOpenTx,
  onSoftDelete,
  onRestore,
  onPermanentDelete,
}: TransactionsPageProps) {
  const [showTrash, setShowTrash] = useState(false);
  const [search, setSearch] = useState('');
  const [accountFilter, setAccountFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const trashCount = state.transactions.filter((t) => t.deletedAt).length;
  const runningBalances = useMemo(() => calcRunningBalances(state), [state]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.transactions
      .filter((t) => (showTrash ? Boolean(t.deletedAt) : !t.deletedAt))
      .filter((t) =>
        accountFilter === 'ALL'
          ? true
          : t.accountId === accountFilter || t.destinationAccountId === accountFilter
      )
      .filter((t) => (typeFilter === 'ALL' ? true : t.type === typeFilter))
      .filter((t) =>
        q
          ? `${t.description} ${t.category} ${t.ref}`.toLowerCase().includes(q)
          : true
      )
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  }, [state.transactions, showTrash, accountFilter, typeFilter, search]);

  return (
    <div className="fv-card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-bold text-base">Mutasi Rekening &amp; Buku Kas</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Running balance akurat per transaksi, filter akun/tipe, nomor referensi, dan arsip soft-delete.
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setShowTrash((v) => !v)}
          >
            {showTrash ? 'Kembali ke Aktif' : `Arsip Terhapus (${trashCount})`}
          </button>
          <button type="button" className="btn-primary" onClick={() => onOpenTx('EXPENSE')}>
            + Catat Transaksi
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <input
          className="fv-input"
          style={{ maxWidth: 260 }}
          placeholder="Cari merchant, ref, kategori..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="fv-input"
          style={{ maxWidth: 200 }}
          value={accountFilter}
          onChange={(e) => setAccountFilter(e.target.value)}
        >
          <option value="ALL">Semua Akun</option>
          {state.accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select
          className="fv-input"
          style={{ maxWidth: 180 }}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="ALL">Semua Tipe</option>
          <option value="INCOME">Pemasukan</option>
          <option value="EXPENSE">Pengeluaran</option>
          <option value="TRANSFER">Transfer</option>
          <option value="DEBT_PAYMENT">Bayar Cicilan</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full fv-table">
          <thead>
            <tr>
              <th>Tanggal / Ref</th>
              <th>Deskripsi &amp; Kategori</th>
              <th>Akun / Rute</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Nominal</th>
              <th style={{ textAlign: 'right' }}>Saldo Berjalan</th>
              <th style={{ textAlign: 'center' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-6 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {showTrash ? 'Arsip transaksi kosong.' : 'Tidak ada transaksi yang cocok.'}
                </td>
              </tr>
            ) : (
              rows.map((tx) => {
                const route =
                  tx.type === 'TRANSFER'
                    ? `${getAccountName(state, tx.accountId)} → ${getAccountName(
                        state,
                        tx.destinationAccountId
                      )}`
                    : getAccountName(state, tx.accountId);
                const runBal = tx.deletedAt ? null : runningBalances[tx.id];
                const amtClass =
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
                    <td style={{ color: 'var(--text-muted)' }}>{route}</td>
                    <td>
                      <Badge
                        variant={
                          tx.status === 'Reconciled'
                            ? 'green'
                            : tx.status === 'Pending'
                              ? 'amber'
                              : 'blue'
                        }
                      >
                        {tx.status}
                      </Badge>
                    </td>
                    <td style={{ textAlign: 'right' }} className={`font-bold tabular ${amtClass}`}>
                      {prefix}
                      {formatRupiah(tx.amount, state.masked)}
                    </td>
                    <td style={{ textAlign: 'right' }} className="tabular">
                      {runBal === null || runBal === undefined
                        ? '-'
                        : formatRupiah(runBal, state.masked)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      {tx.deletedAt ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            className="text-xs font-semibold text-emerald-500 inline-flex items-center gap-1 hover:underline"
                            onClick={() => onRestore(tx.id)}
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Pulihkan
                          </button>
                          <button
                            type="button"
                            className="text-xs font-semibold text-rose-500 inline-flex items-center gap-1 hover:underline"
                            onClick={() => onPermanentDelete(tx.id)}
                            title="Hapus permanen"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="text-xs font-semibold text-rose-500 hover:underline"
                          onClick={() => onSoftDelete(tx.id)}
                        >
                          Hapus
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
