import { useEffect, useState } from 'react';
import { ASSET_CLASSES, type AssetClass, type Holding } from '../../types/finance';
import { Modal } from './Modal';

interface AssetModalProps {
  open: boolean;
  editing?: Holding | null;
  onClose: () => void;
  onSubmit: (data: Omit<Holding, 'id'>, editId?: string) => void;
}

export function AssetModal({ open, editing, onClose, onSubmit }: AssetModalProps) {
  const [ticker, setTicker] = useState('');
  const [name, setName] = useState('');
  const [assetClass, setAssetClass] = useState<AssetClass>('Saham IDX');
  const [units, setUnits] = useState('');
  const [avgCost, setAvgCost] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');
  const [yieldReceived, setYieldReceived] = useState('0');

  useEffect(() => {
    if (!open) return;
    setTicker(editing?.ticker ?? '');
    setName(editing?.name ?? '');
    setAssetClass(editing?.assetClass ?? 'Saham IDX');
    setUnits(editing ? String(editing.units) : '');
    setAvgCost(editing ? String(editing.avgCost) : '');
    setCurrentPrice(editing ? String(editing.currentPrice) : '');
    setYieldReceived(String(editing?.yieldReceived ?? 0));
  }, [open, editing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTicker = ticker.trim().toUpperCase();
    if (!cleanTicker) return;
    onSubmit(
      {
        ticker: cleanTicker,
        name: name.trim() || cleanTicker,
        assetClass,
        units: Number(units || 0),
        avgCost: Number(avgCost || 0),
        currentPrice: Number(currentPrice || 0),
        yieldReceived: Number(yieldReceived || 0),
      },
      editing?.id
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      title={editing ? `Edit Holding ${editing.ticker}` : 'Tambah Holding Investasi / Aset Riil'}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Ticker / Kode
            </label>
            <input
              className="fv-input mt-1 uppercase"
              placeholder="Mis. BBCA"
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Kelas Aset
            </label>
            <select
              className="fv-input mt-1"
              value={assetClass}
              onChange={(e) => setAssetClass(e.target.value as AssetClass)}
            >
              {ASSET_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Nama Aset
          </label>
          <input
            className="fv-input mt-1"
            placeholder="Mis. Bank Central Asia Tbk"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Unit
            </label>
            <input
              type="number"
              step="0.000001"
              className="fv-input mt-1 tabular"
              value={units}
              onChange={(e) => setUnits(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Avg Cost
            </label>
            <input
              type="number"
              className="fv-input mt-1 tabular"
              value={avgCost}
              onChange={(e) => setAvgCost(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Harga Kini
            </label>
            <input
              type="number"
              className="fv-input mt-1 tabular"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(e.target.value)}
              required
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Total Dividen / Kupon Diterima (IDR)
          </label>
          <input
            type="number"
            min={0}
            className="fv-input mt-1 tabular"
            value={yieldReceived}
            onChange={(e) => setYieldReceived(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2 mt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="btn-primary">
            {editing ? 'Simpan Perubahan' : 'Simpan Aset'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
