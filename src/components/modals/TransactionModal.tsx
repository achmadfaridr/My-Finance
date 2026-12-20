import { useEffect, useState } from 'react';
import {
  CATEGORIES,
  type Account,
  type Debt,
  type Transaction,
  type TransactionStatus,
  type TransactionType,
} from '../../types/finance';
import { todayISO } from '../../lib/format';
import { Modal } from './Modal';

interface TransactionModalProps {
  open: boolean;
  initialType?: TransactionType;
  initialDebtId?: string | null;
  accounts: Account[];
  debts: Debt[];
  onClose: () => void;
  onSubmit: (data: Omit<Transaction, 'id' | 'ref' | 'deletedAt'>) => void;
}

export function TransactionModal({
  open,
  initialType = 'EXPENSE',
  initialDebtId = null,
  accounts,
  debts,
  onClose,
  onSubmit,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState('');
  const [destinationAccountId, setDestinationAccountId] = useState('');
  const [debtId, setDebtId] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(todayISO());
  const [status, setStatus] = useState<TransactionStatus>('Cleared');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setType(initialType);
    setDate(todayISO());
    setStatus('Cleared');
    setDescription('');
    setError(null);
    const defaultAcc = accounts[0]?.id ?? '';
    const secondAcc = accounts[1]?.id ?? defaultAcc;
    setAccountId(defaultAcc);
    setDestinationAccountId(secondAcc);
    const targetDebt = initialDebtId
      ? debts.find((d) => d.id === initialDebtId)
      : debts.find((d) => d.remaining > 0) ?? debts[0];
    setDebtId(targetDebt?.id ?? '');
    if (initialType === 'DEBT_PAYMENT' && targetDebt) {
      setAmount(String(Math.min(targetDebt.monthly || targetDebt.remaining, targetDebt.remaining)));
      setDescription(`Cicilan ${targetDebt.name}`);
    } else {
      setAmount('');
    }
    if (initialType !== 'TRANSFER') {
      setCategory(CATEGORIES[initialType][0] ?? 'Lainnya');
    }
  }, [open, initialType, initialDebtId, accounts, debts]);

  useEffect(() => {
    if (type !== 'TRANSFER') {
      const list = CATEGORIES[type];
      if (!list.includes(category)) {
        setCategory(list[0] ?? 'Lainnya');
      }
    }
  }, [type, category]);

  const applyQuickChip = (
    chipType: Exclude<TransactionType, 'TRANSFER'>,
    chipCat: string,
    chipAmount: number,
    chipDesc: string
  ) => {
    setType(chipType);
    setCategory(chipCat);
    setAmount(String(chipAmount));
    setDescription(chipDesc);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      setError('Nominal transaksi harus lebih dari 0.');
      return;
    }
    if (!accountId) {
      setError('Silakan pilih akun terlebih dahulu.');
      return;
    }
    if (type === 'TRANSFER') {
      if (!destinationAccountId || accountId === destinationAccountId) {
        setError('Akun sumber dan akun tujuan transfer harus berbeda.');
        return;
      }
    }
    if (!description.trim()) {
      setError('Merchant / deskripsi transaksi wajib diisi.');
      return;
    }

    onSubmit({
      type,
      amount: numericAmount,
      accountId,
      destinationAccountId: type === 'TRANSFER' ? destinationAccountId : null,
      debtId: type === 'DEBT_PAYMENT' && debtId ? debtId : null,
      category: type === 'TRANSFER' ? 'Transfer' : category || 'Lainnya',
      date,
      status,
      description: description.trim(),
    });
    onClose();
  };

  const categoryList = type === 'TRANSFER' ? [] : CATEGORIES[type];

  return (
    <Modal open={open} title="Catat Transaksi Detail" onClose={onClose}>
      <div className="flex flex-wrap gap-1.5 mb-3">
        <button
          type="button"
          className="px-2.5 py-1 rounded-full text-xs border hover:opacity-80 transition"
          style={{ borderColor: 'var(--border)' }}
          onClick={() => applyQuickChip('EXPENSE', 'Makanan & Minuman', 45000, 'Makan Siang')}
        >
          Makan 45rb
        </button>
        <button
          type="button"
          className="px-2.5 py-1 rounded-full text-xs border hover:opacity-80 transition"
          style={{ borderColor: 'var(--border)' }}
          onClick={() => applyQuickChip('EXPENSE', 'Transportasi', 25000, 'Ojek Online')}
        >
          Ojek 25rb
        </button>
        <button
          type="button"
          className="px-2.5 py-1 rounded-full text-xs border hover:opacity-80 transition"
          style={{ borderColor: 'var(--border)' }}
          onClick={() => applyQuickChip('INCOME', 'Gaji & Honor', 14500000, 'Gaji Bulanan')}
        >
          Gaji 14,5jt
        </button>
      </div>

      {error && (
        <div className="mb-3 p-2.5 rounded-xl text-xs bg-rose-500/15 text-rose-500 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Tipe
            </label>
            <select
              className="fv-input mt-1"
              value={type}
              onChange={(e) => setType(e.target.value as TransactionType)}
            >
              <option value="EXPENSE">Pengeluaran</option>
              <option value="INCOME">Pemasukan</option>
              <option value="TRANSFER">Transfer Antar Akun</option>
              <option value="DEBT_PAYMENT">Pembayaran Cicilan</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Nominal (IDR)
            </label>
            <input
              type="number"
              min={1}
              className="fv-input mt-1 tabular"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Akun Sumber
            </label>
            <select
              className="fv-input mt-1"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {type === 'TRANSFER' ? (
            <div>
              <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Akun Tujuan
              </label>
              <select
                className="fv-input mt-1"
                value={destinationAccountId}
                onChange={(e) => setDestinationAccountId(e.target.value)}
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Kategori
              </label>
              <select
                className="fv-input mt-1"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categoryList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {type === 'DEBT_PAYMENT' && debts.length > 0 && (
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Cicilan / Utang yang Dibayar (otomatis mengurangi sisa pokok)
            </label>
            <select
              className="fv-input mt-1"
              value={debtId}
              onChange={(e) => setDebtId(e.target.value)}
            >
              <option value="">-- Tidak dikaitkan --</option>
              {debts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} (Sisa: Rp {Math.round(d.remaining).toLocaleString('id-ID')})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Tanggal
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
              Status
            </label>
            <select
              className="fv-input mt-1"
              value={status}
              onChange={(e) => setStatus(e.target.value as TransactionStatus)}
            >
              <option value="Cleared">Cleared</option>
              <option value="Pending">Pending</option>
              <option value="Reconciled">Reconciled</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Merchant / Deskripsi
          </label>
          <input
            className="fv-input mt-1"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Contoh: Kopi Kenangan / Pembayaran Listrik"
            required
          />
        </div>

        <div className="flex justify-end gap-2 mt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="btn-primary">
            Simpan Transaksi
          </button>
        </div>
      </form>
    </Modal>
  );
}
