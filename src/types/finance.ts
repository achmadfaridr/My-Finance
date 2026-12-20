export type PageId =
  | 'dashboard'
  | 'transactions'
  | 'accounts'
  | 'budgets'
  | 'savings'
  | 'debts'
  | 'portfolio'
  | 'reports'
  | 'reconciliation'
  | 'activity'
  | 'settings';

export type ReportTab = 'cashflow' | 'balance' | 'budget';
export type ReportPeriod = 'month' | 'prev_month' | 'quarter' | 'year' | 'all';

export type AccountType =
  | 'BANK'
  | 'SAVINGS'
  | 'EWALLET'
  | 'CASH'
  | 'SECURITIES'
  | 'CRYPTO'
  | 'CREDIT';

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'DEBT_PAYMENT';
export type TransactionStatus = 'Cleared' | 'Pending' | 'Reconciled';
export type ReconciliationMode = 'CREATE_TRANSACTION' | 'UPDATE_OPENING_BALANCE';

export type AssetClass =
  | 'Saham IDX'
  | 'Reksa Dana'
  | 'SBN / Obligasi'
  | 'Kripto'
  | 'Logam Mulia'
  | 'Deposito'
  | 'Aset Riil';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  openingBalance: number;
}

export interface Transaction {
  id: string;
  ref: string;
  type: TransactionType;
  amount: number;
  accountId: string;
  destinationAccountId?: string | null;
  debtId?: string | null;
  category: string;
  date: string; // YYYY-MM-DD
  description: string;
  status: TransactionStatus;
  deletedAt: string | null;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  current: number;
}

export interface Debt {
  id: string;
  name: string;
  original: number;
  remaining: number;
  monthly: number;
  tenor: string;
}

export interface Holding {
  id: string;
  ticker: string;
  name: string;
  assetClass: AssetClass;
  units: number;
  avgCost: number;
  currentPrice: number;
  yieldReceived: number;
}

export interface ReconciliationRecord {
  id: string;
  date: string;
  accountId: string;
  diff: number;
  mode: ReconciliationMode;
}

export interface ActivityLog {
  id: string;
  time: string;
  action: string;
  entity: string;
  summary: string;
}

export interface FinanceState {
  masked: boolean;
  streakDays: number;
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  debts: Debt[];
  holdings: Holding[];
  reconciliations: ReconciliationRecord[];
  activityLogs: ActivityLog[];
}

export const CATEGORIES: Record<Exclude<TransactionType, 'TRANSFER'>, string[]> = {
  INCOME: ['Gaji & Honor', 'Freelance', 'Dividen / Kupon', 'Bonus', 'Lainnya'],
  EXPENSE: [
    'Makanan & Minuman',
    'Transportasi',
    'Tagihan & Utilitas',
    'Belanja',
    'Hiburan',
    'Kesehatan',
    'Pendidikan',
    'Lainnya',
  ],
  DEBT_PAYMENT: ['Cicilan & Utang'],
};

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  BANK: 'Bank',
  SAVINGS: 'Tabungan',
  EWALLET: 'E-Wallet',
  CASH: 'Kas Tunai',
  SECURITIES: 'Sekuritas / Broker',
  CRYPTO: 'Crypto Custody',
  CREDIT: 'Kartu Kredit',
};

export const ASSET_CLASSES: AssetClass[] = [
  'Saham IDX',
  'Reksa Dana',
  'SBN / Obligasi',
  'Kripto',
  'Logam Mulia',
  'Deposito',
  'Aset Riil',
];
