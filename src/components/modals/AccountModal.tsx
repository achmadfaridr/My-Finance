import { useEffect, useState } from 'react';
import { ACCOUNT_TYPE_LABELS, type Account, type AccountType } from '../../types/finance';
import { Modal } from './Modal';

interface AccountModalProps {
  open: boolean;
  editing?: Account | null;
  onClose: () => void;
  onSubmit: (data: Omit<Account, 'id'>, editId?: string) => void;
}

export function AccountModal({ open, editing, onClose, onSubmit }: AccountModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('BANK');
  const [openingBalance, setOpeningBalance] = useState('0');

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? '');
    setType(editing?.type ?? 'BANK');
    setOpeningBalance(String(editing?.openingBalance ?? 0));
  }, [open, editing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit(
      {
        name: name.trim(),
        type,
        openingBalance: Number(openingBalance || 0),
      },
      editing?.id
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editing ? 'Edit Akun / Kantong' : 'Tambah Akun / Kantong'}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Nama Akun
          </label>
          <input
            className="fv-input mt-1"
            placeholder="Mis. Bank Mandiri / Bibit / OVO"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Jenis Akun
          </label>
          <select
            className="fv-input mt-1"
            value={type}
            onChange={(e) => setType(e.target.value as AccountType)}
          >
            {(Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[]).map((k) => (
              <option key={k} value={k}>
                {ACCOUNT_TYPE_LABELS[k]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Saldo Awal (IDR)
          </label>
          <input
            type="number"
            className="fv-input mt-1 tabular"
            value={openingBalance}
            onChange={(e) => setOpeningBalance(e.target.value)}
            required
          />
        </div>
        <div className="flex justify-end gap-2 mt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="btn-primary">
            {editing ? 'Simpan Perubahan' : 'Simpan Akun'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
