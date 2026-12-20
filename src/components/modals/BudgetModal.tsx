import { useEffect, useState } from 'react';
import { CATEGORIES, type Budget } from '../../types/finance';
import { Modal } from './Modal';

interface BudgetModalProps {
  open: boolean;
  editing?: Budget | null;
  onClose: () => void;
  onSubmit: (data: Omit<Budget, 'id'>, editId?: string) => void;
}

export function BudgetModal({ open, editing, onClose, onSubmit }: BudgetModalProps) {
  const [category, setCategory] = useState(CATEGORIES.EXPENSE[0]);
  const [limit, setLimit] = useState('1000000');

  useEffect(() => {
    if (!open) return;
    setCategory(editing?.category ?? CATEGORIES.EXPENSE[0]);
    setLimit(String(editing?.limit ?? 1000000));
  }, [open, editing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ category, limit: Number(limit || 0) }, editing?.id);
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editing ? 'Edit Anggaran Kategori' : 'Tambah Anggaran Bulanan'}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Kategori Pengeluaran
          </label>
          <select
            className="fv-input mt-1"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.EXPENSE.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Batas Anggaran per Bulan (IDR)
          </label>
          <input
            type="number"
            min={0}
            className="fv-input mt-1 tabular"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            required
          />
        </div>
        <div className="flex justify-end gap-2 mt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="btn-primary">
            Simpan Anggaran
          </button>
        </div>
      </form>
    </Modal>
  );
}
