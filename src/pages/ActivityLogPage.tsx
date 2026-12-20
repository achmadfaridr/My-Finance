import { Badge } from '../components/ui/Badge';
import { downloadFile, escapeCsvCell } from '../lib/format';
import type { FinanceState } from '../types/finance';

interface ActivityLogPageProps {
  state: FinanceState;
  onToast: (msg: string) => void;
}

export function ActivityLogPage({ state, onToast }: ActivityLogPageProps) {
  const exportCsv = () => {
    const header = ['Waktu', 'Aksi', 'Entitas', 'Ringkasan'].map(escapeCsvCell).join(',');
    const body = state.activityLogs
      .map((l) => [l.time, l.action, l.entity, l.summary].map(escapeCsvCell).join(','))
      .join('\n');
    downloadFile(`${header}\n${body}`, 'myfinance-activity-log.csv', 'text/csv;charset=utf-8;');
    onToast('CSV Activity Log berhasil diunduh.');
  };

  return (
    <div className="fv-card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-bold text-base">Activity Log &amp; Audit Trail</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Mencatat perubahan transaksi, akun, anggaran, target, utang, portofolio, dan rekonsiliasi.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={exportCsv}>
          Ekspor CSV Audit
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full fv-table">
          <thead>
            <tr>
              <th>Waktu</th>
              <th>Aksi</th>
              <th>Entitas</th>
              <th>Ringkasan</th>
            </tr>
          </thead>
          <tbody>
            {state.activityLogs.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-6 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Belum ada catatan aktivitas.
                </td>
              </tr>
            ) : (
              state.activityLogs.map((l) => (
                <tr key={l.id}>
                  <td className="text-xs tabular whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                    {l.time}
                  </td>
                  <td>
                    <Badge
                      variant={
                        l.action === 'DELETE'
                          ? 'red'
                          : l.action === 'CREATE' || l.action === 'RESTORE'
                            ? 'green'
                            : 'blue'
                      }
                    >
                      {l.action}
                    </Badge>
                  </td>
                  <td className="font-semibold">{l.entity}</td>
                  <td>{l.summary}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
