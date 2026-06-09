import { create } from 'zustand';
import db from './db';
import { calcDerived, DEFAULT_CATEGORIES } from '../utils/calc';

const settingsToMap = (rows) =>
  Object.fromEntries(rows.map(r => [r.key, r.value]));

const DEFAULT_SETTINGS = [
  { key: 'balance',           value: 0           },
  { key: 'cash_balance',      value: 0           },
  { key: 'taxRate',           value: 0.20        },
  { key: 'goals_pct',         value: 10          },
  { key: 'bills_due_day',     value: 1           },
  { key: 'home_hero',         value: 'safe'      },
  { key: 'accent_color',      value: '#D4FF3A'   },
  { key: 'budget_philosophy', value: 'envelopes' },
  { key: 'bank_connected',    value: false       },
  { key: 'bank_name',         value: 'BMO'       },
];

export const useStore = create((set, get) => ({
  shifts:       [],
  transactions: [],
  goals:        [],
  accounts:     [],
  settings:     {},
  derived:      {},
  loading:      true,

  // ── Init ─────────────────────────────────────────────────
  init: async () => {
    const count = await db.settings.count();
    if (count === 0) {
      await db.settings.bulkPut(DEFAULT_SETTINGS);
    }

    const [shifts, transactions, goals, settingsRows, accounts] = await Promise.all([
      db.shifts.orderBy('date').reverse().toArray(),
      db.transactions.orderBy('date').reverse().toArray(),
      db.goals.toArray(),
      db.settings.toArray(),
      db.accounts.toArray(),
    ]);

    const settings = settingsToMap(settingsRows);
    const cats     = settings.categories ?? DEFAULT_CATEGORIES;
    const derived  = calcDerived(shifts, transactions, goals, { ...settings, categories: cats });

    set({ shifts, transactions, goals, accounts, settings, derived, loading: false });
  },

  // ── Recompute derived ─────────────────────────────────────
  _recompute: () => {
    const { shifts, transactions, goals, settings } = get();
    const cats    = settings.categories ?? DEFAULT_CATEGORIES;
    const derived = calcDerived(shifts, transactions, goals, { ...settings, categories: cats });
    set({ derived });
  },

  // ── Shifts ────────────────────────────────────────────────
  addShift: async (data) => {
    const id    = await db.shifts.add(data);
    const shift = { ...data, id };
    set(s => ({ shifts: [shift, ...s.shifts].sort((a, b) => b.date.localeCompare(a.date)) }));
    get()._recompute();
    return id;
  },

  updateShift: async (id, updates) => {
    await db.shifts.update(id, updates);
    set(s => ({ shifts: s.shifts.map(sh => sh.id === id ? { ...sh, ...updates } : sh) }));
    get()._recompute();
  },

  deleteShift: async (id) => {
    await db.shifts.delete(id);
    set(s => ({ shifts: s.shifts.filter(sh => sh.id !== id) }));
    get()._recompute();
  },

  // ── Transactions ──────────────────────────────────────────
  addTransaction: async (data) => {
    const id = await db.transactions.add(data);
    const tx = { ...data, id };
    set(s => ({ transactions: [tx, ...s.transactions].sort((a, b) => b.date.localeCompare(a.date)) }));
    get()._recompute();
    return id;
  },

  deleteTransaction: async (id) => {
    await db.transactions.delete(id);
    set(s => ({ transactions: s.transactions.filter(t => t.id !== id) }));
    get()._recompute();
  },

  hideTransaction: async (id) => {
    await db.transactions.update(id, { hidden: true });
    set(s => ({ transactions: s.transactions.map(t => t.id === id ? { ...t, hidden: true } : t) }));
    get()._recompute();
  },

  // ── Goals ─────────────────────────────────────────────────
  addGoal: async (data) => {
    const id   = await db.goals.add(data);
    const goal = { ...data, id };
    set(s => ({ goals: [...s.goals, goal] }));
    get()._recompute();
    return id;
  },

  addToGoal: async (id, amount) => {
    const goal = get().goals.find(g => g.id === id);
    if (!goal) return;
    const newCurrent = Math.max(0, goal.current + amount);
    await db.goals.update(id, { current: newCurrent });
    set(s => ({ goals: s.goals.map(g => g.id === id ? { ...g, current: newCurrent } : g) }));
    get()._recompute();
  },

  updateGoal: async (id, updates) => {
    await db.goals.update(id, updates);
    set(s => ({ goals: s.goals.map(g => g.id === id ? { ...g, ...updates } : g) }));
    get()._recompute();
  },

  deleteGoal: async (id) => {
    await db.goals.delete(id);
    set(s => ({ goals: s.goals.filter(g => g.id !== id) }));
    get()._recompute();
  },

  // ── Settings ──────────────────────────────────────────────
  setSetting: async (key, value) => {
    await db.settings.put({ key, value });
    set(s => ({ settings: { ...s.settings, [key]: value } }));
    get()._recompute();
  },

  setBalance: async (balance) => {
    await db.settings.put({ key: 'balance', value: balance });
    set(s => ({ settings: { ...s.settings, balance } }));
    get()._recompute();
  },

  setCashBalance: async (cash_balance) => {
    await db.settings.put({ key: 'cash_balance', value: cash_balance });
    set(s => ({ settings: { ...s.settings, cash_balance } }));
    get()._recompute();
  },

  addToCashBalance: async (amount) => {
    const current = get().settings.cash_balance ?? 0;
    const next    = Math.max(0, current + amount);
    await db.settings.put({ key: 'cash_balance', value: next });
    set(s => ({ settings: { ...s.settings, cash_balance: next } }));
    get()._recompute();
  },

  setCategoryBudget: async (catKey, budget) => {
    const { settings } = get();
    const cats = { ...(settings.categories ?? DEFAULT_CATEGORIES) };
    cats[catKey] = { ...cats[catKey], budget };
    await db.settings.put({ key: 'categories', value: cats });
    set(s => ({ settings: { ...s.settings, categories: cats } }));
    get()._recompute();
  },

  // ── Plaid ─────────────────────────────────────────────────
  connectPlaid: async (accessToken) => {
    await db.settings.bulkPut([
      { key: 'plaid_access_token', value: accessToken },
      { key: 'bank_connected',     value: true        },
      { key: 'plaid_sync_cursor',  value: null        },
    ]);
    set(s => ({
      settings: {
        ...s.settings,
        plaid_access_token: accessToken,
        bank_connected:     true,
        plaid_sync_cursor:  null,
      },
    }));
    return get().syncPlaid();
  },

  syncPlaid: async () => {
    const { settings } = get();
    const accessToken = settings.plaid_access_token;
    if (!accessToken) return { error: 'No access token' };

    const apiBase = import.meta.env.VITE_API_BASE || '';
    try {
      const res  = await fetch(`${apiBase}/api/sync-transactions`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          access_token: accessToken,
          cursor:       settings.plaid_sync_cursor || null,
        }),
      });
      const data = await res.json();

      if (res.status === 401 && data.error === 'ITEM_LOGIN_REQUIRED') {
        await db.settings.put({ key: 'bank_connected', value: false });
        set(s => ({ settings: { ...s.settings, bank_connected: false } }));
        return { error: 'ITEM_LOGIN_REQUIRED' };
      }
      if (!res.ok) throw new Error(data.error || 'Sync failed');

      // ── Update accounts ────────────────────────────────────
      if (data.accounts?.length) {
        await db.accounts.clear();
        const accountRows = data.accounts.map(a => ({
          plaid_account_id:  a.account_id,
          name:              a.name,
          official_name:     a.official_name || a.name,
          type:              a.type,
          subtype:           a.subtype,
          mask:              a.mask,
          balance_available: a.balances.available,
          balance_current:   a.balances.current,
        }));
        await db.accounts.bulkAdd(accountRows);
        set(s => ({ accounts: accountRows }));

        // Update balance from chequing account only
        const chequing = data.accounts.find(a =>
          a.type === 'depository' && (a.subtype === 'checking' || a.subtype === 'savings')
        ) || data.accounts.find(a => a.type === 'depository');
        if (chequing?.balances?.current != null) {
          await db.settings.put({ key: 'balance', value: chequing.balances.current });
          set(s => ({ settings: { ...s.settings, balance: chequing.balances.current } }));
        }
      }

      // ── Add new transactions (batch dedup via anyOf) ──────
      let insertedCount = 0;
      if (data.added?.length) {
        const plaidIds    = data.added.map(tx => tx.plaid_id);
        const existing    = await db.transactions.where('plaid_id').anyOf(plaidIds).toArray();
        const existingIds = new Set(existing.map(e => e.plaid_id));
        const newTxns     = data.added.filter(tx => !existingIds.has(tx.plaid_id));
        if (newTxns.length) await db.transactions.bulkAdd(newTxns);
        insertedCount = newTxns.length;
      }

      // ── Handle modified transactions (batch lookup) ────────
      if (data.modified?.length) {
        const modIds      = data.modified.map(m => m.plaid_id);
        const existing    = await db.transactions.where('plaid_id').anyOf(modIds).toArray();
        const existingMap = new Map(existing.map(e => [e.plaid_id, e]));
        await Promise.all(
          data.modified
            .filter(m => existingMap.has(m.plaid_id))
            .map(m => db.transactions.update(existingMap.get(m.plaid_id).id, m))
        );
      }

      // ── Handle removed transactions (batch lookup) ─────────
      if (data.removed?.length) {
        const existing = await db.transactions.where('plaid_id').anyOf(data.removed).toArray();
        if (existing.length) await db.transactions.bulkDelete(existing.map(e => e.id));
      }

      // ── Update cursor + last sync time ─────────────────────
      const now = new Date().toISOString();
      await db.settings.bulkPut([
        { key: 'plaid_sync_cursor', value: data.next_cursor },
        { key: 'last_synced',       value: now              },
      ]);
      set(s => ({
        settings: {
          ...s.settings,
          plaid_sync_cursor: data.next_cursor,
          last_synced:       now,
        },
      }));

      // ── Reload transactions and recompute ──────────────────
      const allTxns = await db.transactions.orderBy('date').reverse().toArray();
      set(s => ({ transactions: allTxns }));
      get()._recompute();

      return { added: insertedCount };
    } catch (err) {
      console.error('Plaid sync error:', err);
      return { error: err.message };
    }
  },

  disconnectPlaid: async () => {
    await db.settings.bulkPut([
      { key: 'plaid_access_token', value: null  },
      { key: 'bank_connected',     value: false },
      { key: 'plaid_sync_cursor',  value: null  },
    ]);
    await db.accounts.clear();
    set(s => ({
      accounts: [],
      settings: {
        ...s.settings,
        plaid_access_token: null,
        bank_connected:     false,
        plaid_sync_cursor:  null,
      },
    }));
  },
}));
