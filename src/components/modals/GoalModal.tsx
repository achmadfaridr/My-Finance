import { useEffect, useState } from 'react';
import type { SavingsGoal } from '../../types/finance';
import { Modal } from './Modal';

interface GoalModalProps {
  open: boolean;
  editing?: SavingsGoal | null;
  onClose: () => void;
  onSubmit: (data: Omit<SavingsGoal, 'id'>, editId?: string) => void;
}

export function GoalModal({ open, editing, onClose, onSubmit }: GoalModalProps) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('10000000');
  const [current, setCurrent] = useState('0');

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? '');
    setTarget(String(editing?.target ?? 10000000));
    setCurrent(String(editing?.current ?? 0));
  }, [open, editing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit(
      { name: name.trim(), target: Number(target || 0), current: Number(current || 0) },
      editing?.id
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editing ? 'Edit Target Tabungan' : 'Tambah Target Tabungan'}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Nama Target
          </label>
          <input
            className="fv-input mt-1"
            placeholder="Mis. Dana Liburan / Dana Nikah"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Target (IDR)
            </label>
            <input
              type="number"
              min={1}
              className="fv-input mt-1 tabular"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Terkumpul (IDR)
            </label>
            <input
              type="number"
              min={0}
              className="fv-input mt-1 tabular"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="btn-primary">
            Simpan Target
          </button>
        </div>
      </form>
    </Modal>
  );
}
