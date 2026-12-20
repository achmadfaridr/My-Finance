import type { FinanceState, ReportPeriod, Transaction } from '../types/finance';

export interface FinanceTotals {
  totalLiquid: number;
  totalPortfolio: number;
  totalCost: number;
  totalPnl: number;
  totalYield: number;
  totalLiabilities: number;
  income: number;
  expense: number;
  surplus: number;
  netWorth: number;
  savingRate: number;
  debtRatio: number;
  healthScore: number;
  healthLabel: string;
}

export function getAccountName(state: FinanceState, id?: string | null): string {
  if (!id) return '-';
  return state.accounts.find((a) => a.id === id)?.name ?? '-';
}

export function calcAccountBalance(state: FinanceState, accountId: string): number {
  const acc = state.accounts.find((a) => a.id === accountId);
  if (!acc) return 0;
  let balance = Number(acc.openingBalance || 0);

  for (const tx of state.transactions) {
    if (tx.deletedAt) continue;
    const amount = Number(tx.amount || 0);
    if (tx.type === 'INCOME' && tx.accountId === accountId) {
      balance += amount;
    } else if ((tx.type === 'EXPENSE' || tx.type === 'DEBT_PAYMENT') && tx.accountId === accountId) {
      balance -= amount;
    } else if (tx.type === 'TRANSFER') {
      if (tx.accountId === accountId) balance -= amount;
      if (tx.destinationAccountId === accountId) balance += amount;
    }
  }
  return balance;
}

/**
 * Menghitung saldo berjalan (running balance) akurat per transaksi untuk akun sumbernya.
 * Mengembalikan map: transaction.id -> saldo akun sumber setelah transaksi tersebut.
 */
export function calcRunningBalances(state: FinanceState): Record<string, number> {
  const balances: Record<string, number> = {};
  for (const acc of state.accounts) {
    balances[acc.id] = Number(acc.openingBalance || 0);
  }

  const activeSorted = state.transactions
    .filter((t) => !t.deletedAt)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));

  const txBalanceMap: Record<string, number> = {};

  for (const tx of activeSorted) {
    const amount = Number(tx.amount || 0);
    if (tx.type === 'INCOME') {
      balances[tx.accountId] = (balances[tx.accountId] ?? 0) + amount;
      txBalanceMap[tx.id] = balances[tx.accountId];
    } else if (tx.type === 'EXPENSE' || tx.type === 'DEBT_PAYMENT') {
      balances[tx.accountId] = (balances[tx.accountId] ?? 0) - amount;
      txBalanceMap[tx.id] = balances[tx.accountId];
    } else if (tx.type === 'TRANSFER') {
      balances[tx.accountId] = (balances[tx.accountId] ?? 0) - amount;
      if (tx.destinationAccountId) {
        balances[tx.destinationAccountId] = (balances[tx.destinationAccountId] ?? 0) + amount;
      }
      txBalanceMap[tx.id] = balances[tx.accountId];
    }
  }

  return txBalanceMap;
}

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: ReportPeriod,
  referenceDate?: Date
): Transaction[] {
  const active = transactions.filter((t) => !t.deletedAt);
  if (period === 'all') return active;

  // Gunakan tanggal transaksi terbaru jika tidak ada transaksi di bulan sistem saat ini,
  // supaya data demo tetap informatif.
  const ref =
    referenceDate ??
    (active.length > 0
      ? (() => {
          const sortedDates = active.map((t) => t.date).sort();
          return new Date(sortedDates[sortedDates.length - 1] + 'T00:00:00');
        })()
      : new Date());

  const year = ref.getFullYear();
  const month = ref.getMonth();

  return active.filter((t) => {
    const d = new Date(t.date + 'T00:00:00');
    if (period === 'month') {
      return d.getFullYear() === year && d.getMonth() === month;
    }
    if (period === 'prev_month') {
      const prev = new Date(year, month - 1, 1);
      return d.getFullYear() === prev.getFullYear() && d.getMonth() === prev.getMonth();
    }
    if (period === 'quarter') {
      const q = Math.floor(month / 3);
      return d.getFullYear() === year && Math.floor(d.getMonth() / 3) === q;
    }
    return d.getFullYear() === year;
  });
}

export function calcTotals(state: FinanceState, period: ReportPeriod = 'all'): FinanceTotals {
  const totalLiquid = state.accounts.reduce((sum, a) => sum + calcAccountBalance(state, a.id), 0);
  const totalPortfolio = state.holdings.reduce((sum, h) => sum + h.units * h.currentPrice, 0);
  const totalCost = state.holdings.reduce((sum, h) => sum + h.units * h.avgCost, 0);
  const totalPnl = totalPortfolio - totalCost;
  const totalYield = state.holdings.reduce((sum, h) => sum + Number(h.yieldReceived || 0), 0);
  const totalLiabilities = state.debts.reduce((sum, d) => sum + Number(d.remaining || 0), 0);

  const scopedTx = filterTransactionsByPeriod(state.transactions, period);
  const income = scopedTx
    .filter((t) => t.type === 'INCOME')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const expense = scopedTx
    .filter((t) => t.type === 'EXPENSE' || t.type === 'DEBT_PAYMENT')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const surplus = income - expense;
  const netWorth = totalLiquid + totalPortfolio - totalLiabilities;
  const savingRate = income > 0 ? (surplus / income) * 100 : 0;
  const totalAssets = totalLiquid + totalPortfolio;
  const debtRatio = totalAssets > 0 ? (totalLiabilities / totalAssets) * 100 : 0;
  const healthScore = Math.max(20, Math.min(99, Math.round(55 + savingRate * 0.6 - debtRatio * 0.35)));
  const healthLabel =
    healthScore >= 75
      ? 'Sehat & Terkendali'
      : healthScore >= 55
        ? 'Cukup Baik'
        : 'Perlu Perhatian';

  return {
    totalLiquid,
    totalPortfolio,
    totalCost,
    totalPnl,
    totalYield,
    totalLiabilities,
    income,
    expense,
    surplus,
    netWorth,
    savingRate,
    debtRatio,
    healthScore,
    healthLabel,
  };
}

export interface MonthlyCashflowPoint {
  label: string;
  income: number;
  expense: number;
}

/**
 * Menghitung arus kas per bulan berdasarkan transaksi aktual (tanpa angka hardcoded).
 * Menampilkan hingga 6 bulan terakhir dari data transaksi yang ada.
 */
export function calcMonthlyCashflow(state: FinanceState): MonthlyCashflowPoint[] {
  const active = state.transactions.filter((t) => !t.deletedAt);
  const monthMap = new Map<string, { income: number; expense: number }>();

  for (const tx of active) {
    const key = tx.date.slice(0, 7); // YYYY-MM
    const current = monthMap.get(key) ?? { income: 0, expense: 0 };
    if (tx.type === 'INCOME') {
      current.income += Number(tx.amount);
    } else if (tx.type === 'EXPENSE' || tx.type === 'DEBT_PAYMENT') {
      current.expense += Number(tx.amount);
    }
    monthMap.set(key, current);
  }

  const keys = Array.from(monthMap.keys()).sort().slice(-6);
  const formatter = new Intl.DateTimeFormat('id-ID', { month: 'short', year: '2-digit' });

  return keys.map((key) => {
    const [y, m] = key.split('-').map(Number);
    const entry = monthMap.get(key)!;
    return {
      label: formatter.format(new Date(y, m - 1, 1)),
      income: entry.income,
      expense: entry.expense,
    };
  });
}

export const PERIOD_LABELS: Record<ReportPeriod, string> = {
  month: 'Bulan Ini',
  prev_month: 'Bulan Lalu',
  quarter: 'Kuartal Ini',
  year: 'Tahun Ini',
  all: 'Semua Periode',
};
