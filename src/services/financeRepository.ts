import { supabase } from '../lib/supabase';
import { createEmptyState } from '../lib/seed';
import type { FinanceState } from '../types/finance';

const STORE_KEY_PREFIX = 'myfinance_state_v2';

function getStoreKey(userId?: string | null): string {
  return userId ? `${STORE_KEY_PREFIX}_${userId}` : STORE_KEY_PREFIX;
}

export function loadLocalState(userId?: string | null): FinanceState {
  try {
    const raw = localStorage.getItem(getStoreKey(userId));
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<FinanceState>;
    return normalizeState(parsed);
  } catch {
    return createEmptyState();
  }
}

export function saveLocalState(state: FinanceState, userId?: string | null): void {
  localStorage.setItem(getStoreKey(userId), JSON.stringify(state));
}

export function normalizeState(raw: Partial<FinanceState>): FinanceState {
  return {
    masked: Boolean(raw.masked),
    streakDays: Number(raw.streakDays ?? 0),
    accounts: Array.isArray(raw.accounts) ? raw.accounts : [],
    transactions: Array.isArray(raw.transactions) ? raw.transactions : [],
    budgets: Array.isArray(raw.budgets)
      ? raw.budgets.map((b, i) => ({
          id: b.id || `b-${i}-${b.category}`,
          category: b.category,
          limit: Number(b.limit || 0),
        }))
      : [],
    goals: Array.isArray(raw.goals) ? raw.goals : [],
    debts: Array.isArray(raw.debts) ? raw.debts : [],
    holdings: Array.isArray(raw.holdings)
      ? raw.holdings.map((h, i) => ({
          id: h.id || `h-${i}-${h.ticker}`,
          ticker: h.ticker,
          name: h.name,
          assetClass: h.assetClass,
          units: Number(h.units || 0),
          avgCost: Number(h.avgCost || 0),
          currentPrice: Number(h.currentPrice || 0),
          yieldReceived: Number(h.yieldReceived || 0),
        }))
      : [],
    reconciliations: Array.isArray(raw.reconciliations)
      ? raw.reconciliations.map((r, i) => ({
          id: r.id || `rec-${i}`,
          date: r.date,
          accountId: r.accountId,
          diff: Number(r.diff || 0),
          mode: r.mode,
        }))
      : [],
    activityLogs: Array.isArray(raw.activityLogs)
      ? raw.activityLogs.map((l, i) => ({
          id: l.id || `log-${i}`,
          time: l.time,
          action: l.action,
          entity: l.entity,
          summary: l.summary,
        }))
      : [],
  };
}

/**
 * Mengambil seluruh data milik user yang sedang login dari Supabase.
 * Jika user baru (belum ada data sama sekali di database), mengembalikan null.
 */
export async function fetchCloudState(userId: string): Promise<FinanceState | null> {
  if (!supabase) return null;

  const [prefRes, accRes, txRes, budRes, goalRes, debtRes, holdRes, recRes, logRes] =
    await Promise.all([
      supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('accounts').select('*').eq('user_id', userId),
      supabase.from('transactions').select('*').eq('user_id', userId),
      supabase.from('budgets').select('*').eq('user_id', userId),
      supabase.from('goals').select('*').eq('user_id', userId),
      supabase.from('debts').select('*').eq('user_id', userId),
      supabase.from('holdings').select('*').eq('user_id', userId),
      supabase.from('reconciliations').select('*').eq('user_id', userId),
      supabase
        .from('activity_logs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(200),
    ]);

  const firstError =
    prefRes.error ||
    accRes.error ||
    txRes.error ||
    budRes.error ||
    goalRes.error ||
    debtRes.error ||
    holdRes.error ||
    recRes.error ||
    logRes.error;

  if (firstError) {
    throw new Error(firstError.message);
  }

  const hasAnyData =
    Boolean(prefRes.data) ||
    (accRes.data?.length ?? 0) > 0 ||
    (txRes.data?.length ?? 0) > 0 ||
    (holdRes.data?.length ?? 0) > 0;

  if (!hasAnyData) return null;

  return {
    masked: Boolean(prefRes.data?.masked ?? false),
    streakDays: Number(prefRes.data?.streak_days ?? 0),
    accounts: (accRes.data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      type: r.type,
      openingBalance: Number(r.opening_balance ?? 0),
    })),
    transactions: (txRes.data ?? []).map((r) => ({
      id: r.id,
      ref: r.ref ?? '',
      type: r.type,
      amount: Number(r.amount ?? 0),
      accountId: r.account_id,
      destinationAccountId: r.destination_account_id ?? null,
      debtId: r.debt_id ?? null,
      category: r.category ?? 'Lainnya',
      date: r.tx_date,
      description: r.description,
      status: r.status,
      deletedAt: r.deleted_at ?? null,
    })),
    budgets: (budRes.data ?? []).map((r) => ({
      id: r.id,
      category: r.category,
      limit: Number(r.monthly_limit ?? 0),
    })),
    goals: (goalRes.data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      target: Number(r.target ?? 0),
      current: Number(r.current ?? 0),
    })),
    debts: (debtRes.data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      original: Number(r.original ?? 0),
      remaining: Number(r.remaining ?? 0),
      monthly: Number(r.monthly ?? 0),
      tenor: r.tenor ?? '',
    })),
    holdings: (holdRes.data ?? []).map((r) => ({
      id: r.id,
      ticker: r.ticker,
      name: r.name,
      assetClass: r.asset_class,
      units: Number(r.units ?? 0),
      avgCost: Number(r.avg_cost ?? 0),
      currentPrice: Number(r.current_price ?? 0),
      yieldReceived: Number(r.yield_received ?? 0),
    })),
    reconciliations: (recRes.data ?? []).map((r) => ({
      id: r.id,
      date: r.recon_date,
      accountId: r.account_id,
      diff: Number(r.diff ?? 0),
      mode: r.mode,
    })),
    activityLogs: (logRes.data ?? []).map((r) => ({
      id: r.id,
      time: r.log_time,
      action: r.action,
      entity: r.entity,
      summary: r.summary,
    })),
  };
}

/**
 * Menyinkronkan seluruh state pengguna ke Supabase (replace-sync aman dengan RLS user_id).
 */
export async function pushCloudState(userId: string, state: FinanceState): Promise<void> {
  if (!supabase) return;

  const currentTheme =
    typeof document !== 'undefined'
      ? document.documentElement.getAttribute('data-theme') === 'light'
        ? 'light'
        : 'dark'
      : 'dark';

  const { error: prefError } = await supabase.from('user_preferences').upsert({
    user_id: userId,
    masked: state.masked,
    streak_days: state.streakDays,
    theme: currentTheme,
  });
  if (prefError) throw new Error(prefError.message);

  // Hapus dulu baris yang sudah tidak ada di state, lalu upsert baris aktif
  const syncTable = async <T extends { id: string }>(
    table: string,
    items: T[],
    mapRow: (item: T) => Record<string, unknown>
  ) => {
    if (!supabase) return;
    const { data: existing, error: selErr } = await supabase
      .from(table)
      .select('id')
      .eq('user_id', userId);
    if (selErr) throw new Error(`${table}: ${selErr.message}`);

    const keepIds = new Set(items.map((x) => x.id));
    const toDelete = (existing ?? []).map((r) => r.id as string).filter((id) => !keepIds.has(id));

    if (toDelete.length > 0) {
      const { error: delErr } = await supabase
        .from(table)
        .delete()
        .eq('user_id', userId)
        .in('id', toDelete);
      if (delErr) throw new Error(`${table} delete: ${delErr.message}`);
    }

    if (items.length > 0) {
      const rows = items.map((item) => ({ user_id: userId, ...mapRow(item) }));
      const { error: upErr } = await supabase.from(table).upsert(rows);
      if (upErr) throw new Error(`${table} upsert: ${upErr.message}`);
    }
  };

  await syncTable('accounts', state.accounts, (a) => ({
    id: a.id,
    name: a.name,
    type: a.type,
    opening_balance: a.openingBalance,
  }));

  await syncTable('debts', state.debts, (d) => ({
    id: d.id,
    name: d.name,
    original: d.original,
    remaining: d.remaining,
    monthly: d.monthly,
    tenor: d.tenor,
  }));

  await syncTable('transactions', state.transactions, (t) => ({
    id: t.id,
    ref: t.ref,
    type: t.type,
    amount: t.amount,
    account_id: t.accountId,
    destination_account_id: t.destinationAccountId ?? null,
    debt_id: t.debtId ?? null,
    category: t.category,
    tx_date: t.date,
    description: t.description,
    status: t.status,
    deleted_at: t.deletedAt,
  }));

  await syncTable('budgets', state.budgets, (b) => ({
    id: b.id,
    category: b.category,
    monthly_limit: b.limit,
  }));

  await syncTable('goals', state.goals, (g) => ({
    id: g.id,
    name: g.name,
    target: g.target,
    current: g.current,
  }));

  await syncTable('holdings', state.holdings, (h) => ({
    id: h.id,
    ticker: h.ticker,
    name: h.name,
    asset_class: h.assetClass,
    units: h.units,
    avg_cost: h.avgCost,
    current_price: h.currentPrice,
    yield_received: h.yieldReceived,
  }));

  await syncTable('reconciliations', state.reconciliations, (r) => ({
    id: r.id,
    recon_date: r.date,
    account_id: r.accountId,
    diff: r.diff,
    mode: r.mode,
  }));

  await syncTable('activity_logs', state.activityLogs.slice(0, 150), (l) => ({
    id: l.id,
    log_time: l.time,
    action: l.action,
    entity: l.entity,
    summary: l.summary,
  }));
}
