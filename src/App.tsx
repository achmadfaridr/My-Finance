import { useCallback, useEffect, useRef, useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { AccountModal } from './components/modals/AccountModal';
import { AssetModal } from './components/modals/AssetModal';
import { AuthModal } from './components/modals/AuthModal';
import { BudgetModal } from './components/modals/BudgetModal';
import { DebtModal } from './components/modals/DebtModal';
import { GoalModal } from './components/modals/GoalModal';
import { TransactionModal } from './components/modals/TransactionModal';
import { Toast } from './components/ui/Toast';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import { calcAccountBalance, getAccountName } from './lib/finance';
import { createId, createRef, formatRupiahRaw, nowFormatted } from './lib/format';
import { createEmptyState, createSeedState } from './lib/seed';
import { AccountsPage } from './pages/AccountsPage';
import { ActivityLogPage } from './pages/ActivityLogPage';
import { AuthPage } from './pages/AuthPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DebtsPage } from './pages/DebtsPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ReconciliationPage } from './pages/ReconciliationPage';
import { ReportsPage } from './pages/ReportsPage';
import { SavingsPage } from './pages/SavingsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import {
  fetchCloudState,
  loadLocalState,
  normalizeState,
  pushCloudState,
  saveLocalState,
} from './services/financeRepository';
import type {
  Account,
  Budget,
  Debt,
  FinanceState,
  Holding,
  PageId,
  ReconciliationMode,
  SavingsGoal,
  Transaction,
  TransactionType,
} from './types/finance';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const auth = useAuth();

  const [state, setState] = useState<FinanceState>(() => createEmptyState());
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [hydrating, setHydrating] = useState(false);
  const [cloudMode, setCloudMode] = useState<'synced' | 'syncing' | 'error' | 'local'>('local');

  // Modals state
  const [txModal, setTxModal] = useState<{
    open: boolean;
    type: TransactionType;
    debtId?: string | null;
  }>({ open: false, type: 'EXPENSE' });
  const [accModal, setAccModal] = useState<{ open: boolean; editing: Account | null }>({
    open: false,
    editing: null,
  });
  const [assetModal, setAssetModal] = useState<{ open: boolean; editing: Holding | null }>({
    open: false,
    editing: null,
  });
  const [budgetModal, setBudgetModal] = useState<{ open: boolean; editing: Budget | null }>({
    open: false,
    editing: null,
  });
  const [goalModal, setGoalModal] = useState<{ open: boolean; editing: SavingsGoal | null }>({
    open: false,
    editing: null,
  });
  const [debtModal, setDebtModal] = useState<{ open: boolean; editing: Debt | null }>({
    open: false,
    editing: null,
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const hydratedUserRef = useRef<string | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2800);
  }, []);

  // Simpan otomatis ke localStorage per user setiap state berubah setelah ter-hydrate
  useEffect(() => {
    const userId = auth.user?.id;
    if (!userId || hydratedUserRef.current !== userId) return;
    saveLocalState(state, userId);
  }, [state, auth.user?.id]);

  // Muat data dari Supabase saat user berhasil login
  useEffect(() => {
    const userId = auth.user?.id ?? null;
    if (!userId) {
      hydratedUserRef.current = null;
      setHydrating(false);
      setCloudMode('local');
      setState(createEmptyState());
      setActivePage('dashboard');
      setAuthModalOpen(false);
      return;
    }
    if (hydratedUserRef.current === userId) return;

    let cancelled = false;
    setHydrating(true);
    setCloudMode('syncing');

    fetchCloudState(userId)
      .then(async (cloudState) => {
        if (cancelled) return;
        if (cloudState) {
          hydratedUserRef.current = userId;
          setState(cloudState);
          saveLocalState(cloudState, userId);
          setCloudMode('synced');
          showToast('Data berhasil dimuat dari Supabase.');
        } else {
          // User baru di Supabase: mulai bersih dengan Rekening Utama (atau cache lokal user ini)
          const initialState = loadLocalState(userId);
          hydratedUserRef.current = userId;
          setState(initialState);
          await pushCloudState(userId, initialState);
          if (cancelled) return;
          setCloudMode('synced');
          showToast('Akun siap digunakan! Anda juga bisa memuat data demo dari menu Pengaturan.');
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Supabase load error:', err);
        const fallback = loadLocalState(userId);
        hydratedUserRef.current = userId;
        setState(fallback);
        setCloudMode('error');
        showToast('Gagal memuat dari Supabase. Pastikan grant/schema.sql sudah dijalankan.');
      })
      .finally(() => {
        if (!cancelled) setHydrating(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.user?.id]);

  // Sinkronisasi otomatis (debounce 800ms) ke Supabase saat user sedang login
  useEffect(() => {
    const userId = auth.user?.id;
    if (!userId || hydratedUserRef.current !== userId) return;

    setCloudMode('syncing');
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      pushCloudState(userId, state)
        .then(() => setCloudMode('synced'))
        .catch((err) => {
          console.error('Supabase sync error:', err);
          setCloudMode('error');
        });
    }, 800);

    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [state, auth.user?.id]);

  const withAudit = (
    prev: FinanceState,
    action: string,
    entity: string,
    summary: string
  ): FinanceState['activityLogs'] => [
    { id: createId('log'), time: nowFormatted(), action, entity, summary },
    ...prev.activityLogs,
  ];

  // Handlers: Transaksi
  const handleAddTransaction = (data: Omit<Transaction, 'id' | 'ref' | 'deletedAt'>) => {
    const newTx: Transaction = {
      ...data,
      id: createId('tx'),
      ref: createRef('MF'),
      deletedAt: null,
    };

    setState((prev) => {
      const nextDebts =
        data.type === 'DEBT_PAYMENT' && data.debtId
          ? prev.debts.map((d) =>
              d.id === data.debtId
                ? { ...d, remaining: Math.max(0, Number(d.remaining) - Number(data.amount)) }
                : d
            )
          : prev.debts;

      return {
        ...prev,
        transactions: [...prev.transactions, newTx],
        debts: nextDebts,
        activityLogs: withAudit(
          prev,
          'CREATE',
          'transaction',
          `Catat ${data.type}: ${data.description} (${formatRupiahRaw(data.amount)})`
        ),
      };
    });
    showToast('Transaksi berhasil disimpan.');
  };

  const handleSoftDeleteTx = (id: string) => {
    setState((prev) => {
      const tx = prev.transactions.find((x) => x.id === id);
      if (!tx) return prev;
      return {
        ...prev,
        transactions: prev.transactions.map((x) =>
          x.id === id ? { ...x, deletedAt: new Date().toISOString() } : x
        ),
        activityLogs: withAudit(prev, 'DELETE', 'transaction', `Arsipkan "${tx.description}"`),
      };
    });
    showToast('Transaksi dipindahkan ke arsip.');
  };

  const handleRestoreTx = (id: string) => {
    setState((prev) => {
      const tx = prev.transactions.find((x) => x.id === id);
      if (!tx) return prev;
      return {
        ...prev,
        transactions: prev.transactions.map((x) => (x.id === id ? { ...x, deletedAt: null } : x)),
        activityLogs: withAudit(prev, 'RESTORE', 'transaction', `Pulihkan "${tx.description}"`),
      };
    });
    showToast('Transaksi dipulihkan.');
  };

  const handlePermanentDeleteTx = (id: string) => {
    setState((prev) => {
      const tx = prev.transactions.find((x) => x.id === id);
      if (!tx) return prev;
      return {
        ...prev,
        transactions: prev.transactions.filter((x) => x.id !== id),
        activityLogs: withAudit(prev, 'DELETE', 'transaction', `Hapus permanen "${tx.description}"`),
      };
    });
    showToast('Transaksi dihapus permanen.');
  };

  // Handlers: Akun
  const handleSaveAccount = (data: Omit<Account, 'id'>, editId?: string) => {
    setState((prev) => {
      if (editId) {
        return {
          ...prev,
          accounts: prev.accounts.map((a) => (a.id === editId ? { ...a, ...data } : a)),
          activityLogs: withAudit(prev, 'UPDATE', 'account', `Perbarui akun ${data.name}`),
        };
      }
      return {
        ...prev,
        accounts: [...prev.accounts, { id: createId('acc'), ...data }],
        activityLogs: withAudit(prev, 'CREATE', 'account', `Tambah akun ${data.name}`),
      };
    });
    showToast(editId ? 'Akun diperbarui.' : 'Akun ditambahkan.');
  };

  const handleDeleteAccount = (id: string) => {
    setState((prev) => {
      const acc = prev.accounts.find((a) => a.id === id);
      if (!acc) return prev;
      if (prev.accounts.length <= 1) {
        showToast('Minimal harus ada 1 akun aktif.');
        return prev;
      }
      return {
        ...prev,
        accounts: prev.accounts.filter((a) => a.id !== id),
        activityLogs: withAudit(prev, 'DELETE', 'account', `Hapus akun ${acc.name}`),
      };
    });
  };

  // Handlers: Anggaran
  const handleSaveBudget = (data: Omit<Budget, 'id'>, editId?: string) => {
    setState((prev) => {
      if (editId) {
        return {
          ...prev,
          budgets: prev.budgets.map((b) => (b.id === editId ? { ...b, ...data } : b)),
          activityLogs: withAudit(prev, 'UPDATE', 'budget', `Perbarui anggaran ${data.category}`),
        };
      }
      return {
        ...prev,
        budgets: [...prev.budgets, { id: createId('bud'), ...data }],
        activityLogs: withAudit(prev, 'CREATE', 'budget', `Tambah anggaran ${data.category}`),
      };
    });
    showToast('Anggaran tersimpan.');
  };

  const handleDeleteBudget = (id: string) => {
    setState((prev) => {
      const b = prev.budgets.find((x) => x.id === id);
      if (!b) return prev;
      return {
        ...prev,
        budgets: prev.budgets.filter((x) => x.id !== id),
        activityLogs: withAudit(prev, 'DELETE', 'budget', `Hapus anggaran ${b.category}`),
      };
    });
    showToast('Anggaran dihapus.');
  };

  // Handlers: Target Tabungan
  const handleSaveGoal = (data: Omit<SavingsGoal, 'id'>, editId?: string) => {
    setState((prev) => {
      if (editId) {
        return {
          ...prev,
          goals: prev.goals.map((g) => (g.id === editId ? { ...g, ...data } : g)),
          activityLogs: withAudit(prev, 'UPDATE', 'goal', `Perbarui target ${data.name}`),
        };
      }
      return {
        ...prev,
        goals: [...prev.goals, { id: createId('goal'), ...data }],
        activityLogs: withAudit(prev, 'CREATE', 'goal', `Tambah target ${data.name}`),
      };
    });
    showToast('Target tabungan tersimpan.');
  };

  const handleDeleteGoal = (id: string) => {
    setState((prev) => {
      const g = prev.goals.find((x) => x.id === id);
      if (!g) return prev;
      return {
        ...prev,
        goals: prev.goals.filter((x) => x.id !== id),
        activityLogs: withAudit(prev, 'DELETE', 'goal', `Hapus target ${g.name}`),
      };
    });
    showToast('Target tabungan dihapus.');
  };

  const handleContributeGoal = (id: string, amount: number) => {
    setState((prev) => {
      const g = prev.goals.find((x) => x.id === id);
      if (!g) return prev;
      return {
        ...prev,
        goals: prev.goals.map((x) => (x.id === id ? { ...x, current: x.current + amount } : x)),
        activityLogs: withAudit(
          prev,
          'UPDATE',
          'goal',
          `Kontribusi ${formatRupiahRaw(amount)} ke ${g.name}`
        ),
      };
    });
    showToast(`Kontribusi ${formatRupiahRaw(amount)} berhasil.`);
  };

  // Handlers: Cicilan & Utang
  const handleSaveDebt = (data: Omit<Debt, 'id'>, editId?: string) => {
    setState((prev) => {
      if (editId) {
        return {
          ...prev,
          debts: prev.debts.map((d) => (d.id === editId ? { ...d, ...data } : d)),
          activityLogs: withAudit(prev, 'UPDATE', 'debt', `Perbarui cicilan ${data.name}`),
        };
      }
      return {
        ...prev,
        debts: [...prev.debts, { id: createId('debt'), ...data }],
        activityLogs: withAudit(prev, 'CREATE', 'debt', `Tambah cicilan ${data.name}`),
      };
    });
    showToast('Cicilan / utang tersimpan.');
  };

  const handleDeleteDebt = (id: string) => {
    setState((prev) => {
      const d = prev.debts.find((x) => x.id === id);
      if (!d) return prev;
      return {
        ...prev,
        debts: prev.debts.filter((x) => x.id !== id),
        activityLogs: withAudit(prev, 'DELETE', 'debt', `Hapus cicilan ${d.name}`),
      };
    });
    showToast('Cicilan dihapus.');
  };

  // Handlers: Portofolio
  const handleSaveHolding = (data: Omit<Holding, 'id'>, editId?: string) => {
    setState((prev) => {
      if (editId) {
        return {
          ...prev,
          holdings: prev.holdings.map((h) => (h.id === editId ? { ...h, ...data } : h)),
          activityLogs: withAudit(prev, 'UPDATE', 'portfolio', `Perbarui aset ${data.ticker}`),
        };
      }
      return {
        ...prev,
        holdings: [...prev.holdings, { id: createId('hold'), ...data }],
        activityLogs: withAudit(
          prev,
          'CREATE',
          'portfolio',
          `Tambah aset ${data.ticker} (${data.units} unit)`
        ),
      };
    });
    showToast(editId ? 'Holding diperbarui.' : 'Aset investasi ditambahkan.');
  };

  const handleDeleteHolding = (id: string) => {
    setState((prev) => {
      const h = prev.holdings.find((x) => x.id === id);
      if (!h) return prev;
      return {
        ...prev,
        holdings: prev.holdings.filter((x) => x.id !== id),
        activityLogs: withAudit(prev, 'DELETE', 'portfolio', `Hapus aset ${h.ticker}`),
      };
    });
    showToast('Aset dihapus dari portofolio.');
  };

  // Handler: Rekonsiliasi
  const handleReconcile = (payload: {
    accountId: string;
    date: string;
    statementBalance: number;
    mode: ReconciliationMode;
  }) => {
    setState((prev) => {
      const sysBalance = calcAccountBalance(prev, payload.accountId);
      const diff = payload.statementBalance - sysBalance;
      let nextAccounts = prev.accounts;
      let nextTransactions = prev.transactions;

      if (diff !== 0) {
        if (payload.mode === 'CREATE_TRANSACTION') {
          nextTransactions = [
            ...prev.transactions,
            {
              id: createId('tx-rec'),
              ref: createRef('REC'),
              type: diff > 0 ? 'INCOME' : 'EXPENSE',
              amount: Math.abs(diff),
              accountId: payload.accountId,
              category: diff > 0 ? 'Lainnya' : 'Lainnya',
              date: payload.date,
              status: 'Reconciled',
              description: 'Penyesuaian rekonsiliasi saldo',
              deletedAt: null,
            },
          ];
        } else {
          nextAccounts = prev.accounts.map((a) =>
            a.id === payload.accountId
              ? { ...a, openingBalance: Number(a.openingBalance || 0) + diff }
              : a
          );
        }
      }

      return {
        ...prev,
        accounts: nextAccounts,
        transactions: nextTransactions,
        reconciliations: [
          {
            id: createId('rec'),
            date: payload.date,
            accountId: payload.accountId,
            diff,
            mode: payload.mode,
          },
          ...prev.reconciliations,
        ],
        activityLogs: withAudit(
          prev,
          'RECONCILE',
          'account',
          `Rekonsiliasi ${getAccountName(prev, payload.accountId)} (selisih ${formatRupiahRaw(diff)})`
        ),
      };
    });
    showToast('Rekonsiliasi tersimpan.');
  };

  // Handler: Import / Sync / Reset
  const handleImportJson = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<FinanceState>;
      const normalized = normalizeState(parsed);
      setState({
        ...normalized,
        activityLogs: [
          {
            id: createId('log'),
            time: nowFormatted(),
            action: 'IMPORT',
            entity: 'system',
            summary: 'Impor data backup JSON berhasil',
          },
          ...normalized.activityLogs,
        ],
      });
      showToast('Backup JSON berhasil diimpor.');
    } catch {
      showToast('File JSON tidak valid.');
    }
  };

  const handleManualSync = async () => {
    if (!auth.user) return;
    setCloudMode('syncing');
    try {
      await pushCloudState(auth.user.id, state);
      setCloudMode('synced');
      showToast('Data berhasil disinkronkan ke Supabase.');
    } catch (err) {
      console.error(err);
      setCloudMode('error');
      showToast('Gagal sinkronisasi ke Supabase.');
    }
  };

  if (auth.loading || (auth.user && hydrating)) {
    return (
      <div
        className="min-h-screen w-full flex flex-col items-center justify-center gap-3 p-4"
        style={{ background: 'var(--bg-body)', color: 'var(--text)' }}
      >
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-white text-lg animate-pulse"
          style={{ background: 'linear-gradient(135deg,#2563EB,#14B8A6)' }}
        >
          MF
        </div>
        <div className="text-sm font-semibold">
          {auth.loading ? 'Memeriksa sesi login…' : 'Memuat data keuangan Anda…'}
        </div>
      </div>
    );
  }

  if (!auth.user) {
    return (
      <>
        <AuthPage
          theme={theme}
          isSupabaseConfigured={auth.isSupabaseConfigured}
          onToggleTheme={toggleTheme}
          onSignIn={auth.signIn}
          onSignUp={auth.signUp}
        />
        <Toast message={toastMsg} />
      </>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar
        activePage={activePage}
        open={mobileMenuOpen}
        streakDays={state.streakDays}
        cloudMode={cloudMode}
        isAuthenticated={Boolean(auth.user)}
        onSelectPage={setActivePage}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          activePage={activePage}
          masked={state.masked}
          theme={theme}
          userEmail={auth.user?.email ?? null}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onToggleMask={() => setState((prev) => ({ ...prev, masked: !prev.masked }))}
          onToggleTheme={toggleTheme}
          onOpenNewTx={() => setTxModal({ open: true, type: 'EXPENSE' })}
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <main className="p-4 md:p-6 flex flex-col gap-5">
          {activePage === 'dashboard' && (
            <DashboardPage
              state={state}
              theme={theme}
              onNavigate={setActivePage}
              onOpenTx={(type) => setTxModal({ open: true, type })}
            />
          )}

          {activePage === 'transactions' && (
            <TransactionsPage
              state={state}
              onOpenTx={(type) => setTxModal({ open: true, type })}
              onSoftDelete={handleSoftDeleteTx}
              onRestore={handleRestoreTx}
              onPermanentDelete={handlePermanentDeleteTx}
            />
          )}

          {activePage === 'accounts' && (
            <AccountsPage
              state={state}
              onAdd={() => setAccModal({ open: true, editing: null })}
              onEdit={(account) => setAccModal({ open: true, editing: account })}
              onDelete={handleDeleteAccount}
            />
          )}

          {activePage === 'budgets' && (
            <BudgetsPage
              state={state}
              onAdd={() => setBudgetModal({ open: true, editing: null })}
              onEdit={(budget) => setBudgetModal({ open: true, editing: budget })}
              onDelete={handleDeleteBudget}
            />
          )}

          {activePage === 'savings' && (
            <SavingsPage
              state={state}
              onAdd={() => setGoalModal({ open: true, editing: null })}
              onEdit={(goal) => setGoalModal({ open: true, editing: goal })}
              onDelete={handleDeleteGoal}
              onContribute={handleContributeGoal}
            />
          )}

          {activePage === 'debts' && (
            <DebtsPage
              state={state}
              onAdd={() => setDebtModal({ open: true, editing: null })}
              onEdit={(debt) => setDebtModal({ open: true, editing: debt })}
              onDelete={handleDeleteDebt}
              onPayDebt={(debtId) => setTxModal({ open: true, type: 'DEBT_PAYMENT', debtId })}
            />
          )}

          {activePage === 'portfolio' && (
            <PortfolioPage
              state={state}
              onAdd={() => setAssetModal({ open: true, editing: null })}
              onEdit={(holding) => setAssetModal({ open: true, editing: holding })}
              onDelete={handleDeleteHolding}
            />
          )}

          {activePage === 'reports' && <ReportsPage state={state} onToast={showToast} />}

          {activePage === 'reconciliation' && (
            <ReconciliationPage state={state} onReconcile={handleReconcile} />
          )}

          {activePage === 'activity' && <ActivityLogPage state={state} onToast={showToast} />}

          {activePage === 'settings' && (
            <SettingsPage
              state={state}
              isSupabaseConfigured={auth.isSupabaseConfigured}
              userEmail={auth.user?.email ?? null}
              cloudMode={cloudMode}
              onOpenAuth={() => setAuthModalOpen(true)}
              onSyncNow={handleManualSync}
              onImportJson={handleImportJson}
              onResetDemo={() => {
                setState(createSeedState());
                showToast('Data demo dipulihkan.');
              }}
              onEmptyMode={() => {
                setState(createEmptyState());
                showToast('Mode kosong diaktifkan.');
              }}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <TransactionModal
        open={txModal.open}
        initialType={txModal.type}
        initialDebtId={txModal.debtId}
        accounts={state.accounts}
        debts={state.debts}
        onClose={() => setTxModal({ open: false, type: 'EXPENSE' })}
        onSubmit={handleAddTransaction}
      />

      <AccountModal
        open={accModal.open}
        editing={accModal.editing}
        onClose={() => setAccModal({ open: false, editing: null })}
        onSubmit={handleSaveAccount}
      />

      <AssetModal
        open={assetModal.open}
        editing={assetModal.editing}
        onClose={() => setAssetModal({ open: false, editing: null })}
        onSubmit={handleSaveHolding}
      />

      <BudgetModal
        open={budgetModal.open}
        editing={budgetModal.editing}
        onClose={() => setBudgetModal({ open: false, editing: null })}
        onSubmit={handleSaveBudget}
      />

      <GoalModal
        open={goalModal.open}
        editing={goalModal.editing}
        onClose={() => setGoalModal({ open: false, editing: null })}
        onSubmit={handleSaveGoal}
      />

      <DebtModal
        open={debtModal.open}
        editing={debtModal.editing}
        onClose={() => setDebtModal({ open: false, editing: null })}
        onSubmit={handleSaveDebt}
      />

      <AuthModal
        open={authModalOpen}
        isSupabaseConfigured={auth.isSupabaseConfigured}
        userEmail={auth.user?.email ?? null}
        onClose={() => setAuthModalOpen(false)}
        onSignIn={auth.signIn}
        onSignUp={auth.signUp}
        onSignOut={auth.signOut}
        onSuccessToast={showToast}
      />

      <Toast message={toastMsg} />
    </div>
  );
}
export default App;
