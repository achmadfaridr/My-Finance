import { useEffect, useState } from 'react';
import type { Debt } from '../../types/finance';
import { Modal } from './Modal';

interface DebtModalProps {
  open: boolean;
  editing?: Debt | null;
  onClose: () => void;
  onSubmit: (data: Omit<Debt, 'id'>, editId?: string) => void;
}

export function DebtModal({ open, editing, onClose, onSubmit }: DebtModalProps) {
  const [name, setName] = useState('');
  const [original, setOriginal] = useState('');
  const [remaining, setRemaining] = useState('');
  const [monthly, setMonthly] = useState('');
  const [tenor, setTenor] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? '');
    setOriginal(editing ? String(editing.original) : '');
    setRemaining(editing ? String(editing.remaining) : '');
    setMonthly(editing ? String(editing.monthly) : '');
    setTenor(editing?.tenor ?? '');
  }, [open, editing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit(
      {
        name: name.trim(),
        original: Number(original || 0),
        remaining: Number(remaining || 0),
        monthly: Number(monthly || 0),
        tenor: tenor.trim() || '-',
      },
      editing?.id
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editing ? 'Edit Cicilan / Utang' : 'Tambah Cicilan / Utang'}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Nama Cicilan / Kartu Kredit
          </label>
          <input
            className="fv-input mt-1"
            placeholder="Mis. KPR / Cicilan Motor / Kartu Kredit"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Total Pokok Awal (IDR)
            </label>
            <input
              type="number"
              min={0}
              className="fv-input mt-1 tabular"
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Sisa Pokok (IDR)
            </label>
            <input
              type="number"
              min={0}
              className="fv-input mt-1 tabular"
              value={remaining}
              onChange={(e) => setRemaining(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Cicilan / Bulan (IDR)
            </label>
            <input
              type="number"
              min={0}
              className="fv-input mt-1 tabular"
              value={monthly}
              onChange={(e) => setMonthly(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Tenor / Jatuh Tempo
            </label>
            <input
              className="fv-input mt-1"
              placeholder="Mis. 6/12 bln"
              value={tenor}
              onChange={(e) => setTenor(e.target.value)}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="btn-primary">
            Simpan
          </button>
        </div>
      </form>
    </Modal>
  );
}
