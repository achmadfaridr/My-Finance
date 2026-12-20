import { useEffect, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { calcAccountBalance, getAccountName } from '../lib/finance';
import { formatRupiah, todayISO } from '../lib/format';
import type { FinanceState, ReconciliationMode } from '../types/finance';

interface ReconciliationPageProps {
  state: FinanceState;
  onReconcile: (payload: {
    accountId: string;
    date: string;
    statementBalance: number;
    mode: ReconciliationMode;
  }) => void;
}

export function ReconciliationPage({ state, onReconcile }: ReconciliationPageProps) {
  const [accountId, setAccountId] = useState(state.accounts[0]?.id ?? '');
  const [date, setDate] = useState(todayISO());
  const [statement, setStatement] = useState('');
  const [mode, setMode] = useState<ReconciliationMode>('CREATE_TRANSACTION');

  useEffect(() => {
    if (!state.accounts.some((a) => a.id === accountId)) {
      setAccountId(state.accounts[0]?.id ?? '');
    }
  }, [state.accounts, accountId]);

  const sysBalance = accountId ? calcAccountBalance(state, accountId) : 0;
  const stmtBalance = Number(statement || 0);
  const diff = stmtBalance - sysBalance;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId) return;
    onReconcile({
      accountId,
      date,
      statementBalance: stmtBalance,
      mode,
    });
    setStatement('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="fv-card">
        <h2 className="font-bold text-base mb-1">Rekonsiliasi Saldo Akun</h2>
        <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
          Cocokkan saldo sistem dengan mutasi bank aktual.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Pilih Akun
            </label>
            <select
              className="fv-input mt-1"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
            >
              {state.accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Tanggal Mutasi
              </label>
              <input
                type="date"
                className="fv-input mt-1"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Saldo Aktual Mutasi (IDR)
              </label>
              <input
                type="number"
                className="fv-input mt-1 tabular"
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                placeholder={String(Math.round(sysBalance))}
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Mode Penyesuaian
            </label>
            <select
              className="fv-input mt-1"
              value={mode}
              onChange={(e) => setMode(e.target.value as ReconciliationMode)}
            >
              <option value="CREATE_TRANSACTION">Buat Transaksi Penyesuaian</option>
              <option value="UPDATE_OPENING_BALANCE">Perbarui Saldo Awal</option>
            </select>
          </div>

          <div
            className="p-3 rounded-xl border grid grid-cols-3 gap-2 text-xs"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
          >
            <div>
              <div style={{ color: 'var(--text-muted)' }}>Saldo Sistem</div>
              <div className="font-bold tabular mt-0.5">
                {formatRupiah(sysBalance, state.masked)}
              </div>
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)' }}>Saldo Mutasi</div>
              <div className="font-bold tabular mt-0.5">
                {formatRupiah(stmtBalance, state.masked)}
              </div>
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)' }}>Selisih</div>
              <div
                className={`font-bold tabular mt-0.5 ${
                  diff === 0 ? 'text-emerald-500' : diff > 0 ? 'text-blue-500' : 'text-rose-500'
                }`}
              >
                {diff > 0 ? '+' : ''}
                {formatRupiah(diff, state.masked)}
              </div>
            </div>
          </div>

          <button type="submit" className="btn-primary py-2.5">
            Simpan &amp; Sesuaikan
          </button>
        </form>
      </div>

      <div className="fv-card">
        <h3 className="font-bold text-base mb-3">Riwayat Rekonsiliasi</h3>
        <div className="overflow-x-auto">
          <table className="w-full fv-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Akun</th>
                <th style={{ textAlign: 'right' }}>Selisih</th>
                <th>Mode</th>
              </tr>
            </thead>
            <tbody>
              {state.reconciliations.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-xs" style={{ color: 'var(--text-muted)' }}>
                    Belum ada riwayat rekonsiliasi.
                  </td>
                </tr>
              ) : (
                state.reconciliations.map((r) => (
                  <tr key={r.id}>
                    <td className="tabular">{r.date}</td>
                    <td className="font-semibold">{getAccountName(state, r.accountId)}</td>
                    <td style={{ textAlign: 'right' }} className="tabular font-bold">
                      {r.diff > 0 ? '+' : ''}
                      {formatRupiah(r.diff, state.masked)}
                    </td>
                    <td>
                      <Badge variant="blue">
                        {r.mode === 'CREATE_TRANSACTION' ? 'Transaksi' : 'Saldo Awal'}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
