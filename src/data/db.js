import Dexie from 'dexie';

export const db = new Dexie('MoneyMan');

// Version 1 — original schema (kept for migration path)
db.version(1).stores({
  shifts:       '++id, date, status, type',
  transactions: '++id, date, category',
  goals:        '++id',
  settings:     'key',
});

// Version 2 — adds accounts table, indexes plaid_id and account_id on transactions
db.version(2).stores({
  shifts:       '++id, date, status, type',
  transactions: '++id, date, category, account_id, plaid_id',
  goals:        '++id',
  settings:     'key',
  accounts:     '++id, plaid_account_id',
});

// Version 3 — enforces unique plaid_id to prevent duplicate synced transactions
db.version(3).stores({
  shifts:       '++id, date, status, type',
  transactions: '++id, date, category, account_id, &plaid_id',
  goals:        '++id',
  settings:     'key',
  accounts:     '++id, plaid_account_id',
}).upgrade(async tx => {
  // Remove any duplicate plaid_id rows that exist from pre-v3 syncs
  const seen = new Set();
  const dups = [];
  await tx.table('transactions').toCollection().each(row => {
    if (row.plaid_id != null) {
      if (seen.has(row.plaid_id)) dups.push(row.id);
      else seen.add(row.plaid_id);
    }
  });
  if (dups.length) await tx.table('transactions').bulkDelete(dups);
});

export default db;
