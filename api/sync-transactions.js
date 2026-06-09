// api/sync-transactions.js
// Uses Plaid's /transactions/sync endpoint (cursor-based incremental updates).
// On first call (cursor = null): fetches full history, paginating until has_more = false.
// On subsequent calls: fetches only new/modified/removed transactions since last cursor.
// Returns added, modified, removed arrays plus updated account balances.

import { Configuration, PlaidApi, PlaidEnvironments } from 'plaid';

const plaidClient = new PlaidApi(
  new Configuration({
    basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
    baseOptions: {
      headers: {
        'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
        'PLAID-SECRET':    process.env.PLAID_SECRET,
      },
    },
  })
);

// Map Plaid's personal_finance_category to MoneyMan category keys
function mapCategory(tx) {
  const pfc  = tx.personal_finance_category?.primary?.toUpperCase() || '';
  const name = (tx.merchant_name || tx.name || '').toLowerCase();

  if (pfc === 'INCOME' || pfc === 'TRANSFER_IN') return 'income';

  if (pfc === 'FOOD_AND_DRINK') {
    const isGrocery = ['grocer', 'safeway', 'thrifty', 'superstore', 'save-on', 'save on',
      'market', 'loblaws', 'sobeys', 'freshco', 'metro', 'provigo', 'iga'].some(k => name.includes(k));
    return isGrocery ? 'groceries' : 'coffee';
  }
  if (pfc === 'GENERAL_MERCHANDISE' && ['grocer', 'safeway', 'thrifty'].some(k => name.includes(k))) return 'groceries';
  if (pfc === 'TRANSPORTATION' || pfc === 'TRAVEL') return 'transport';
  if (pfc === 'RENT_AND_UTILITIES' || pfc === 'HOME_IMPROVEMENT' || pfc === 'LOAN_PAYMENTS') return 'rent';
  if (pfc === 'ENTERTAINMENT' || pfc === 'PERSONAL_CARE' || pfc === 'MEDICAL'
      || pfc === 'GOVERNMENT_AND_NON_PROFIT' || pfc === 'TRANSFER_OUT') return 'fun';

  // Common subscription services
  const subServices = ['netflix', 'spotify', 'apple', 'icloud', 'google', 'amazon prime',
    'disney', 'crave', 'dropbox', 'microsoft', 'adobe', 'chatgpt', 'openai'];
  if (subServices.some(k => name.includes(k))) return 'subs';
  if (pfc === 'GENERAL_SERVICES' || pfc === 'BANK_FEES') return 'subs';

  return 'coffee'; // last resort: unrecognized transaction type
}

function normalizeTx(tx) {
  return {
    plaid_id:   tx.transaction_id,
    account_id: tx.account_id,
    date:       tx.date,
    merchant:   tx.merchant_name || tx.name,
    category:   mapCategory(tx),
    // Plaid: positive = money out (debit), negative = money in (credit)
    // MoneyMan: negative = spending, positive = income — flip the sign
    amount:     parseFloat((-(tx.amount)).toFixed(2)),
    method:     tx.payment_channel === 'online'
                  ? 'Online'
                  : tx.payment_channel === 'in store'
                    ? 'Card'
                    : 'Other',
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { access_token, cursor } = req.body;
  if (!access_token) return res.status(400).json({ error: 'access_token is required' });
  if (!access_token.startsWith('access-')) return res.status(400).json({ error: 'Invalid token format' });

  const added    = [];
  const modified = [];
  const removed  = [];
  let   nextCursor  = cursor || undefined;
  let   hasMore     = true;
  let   lastAccounts = [];

  try {
    // Loop through all pages until has_more = false
    while (hasMore) {
      const response = await plaidClient.transactionsSync({
        access_token,
        cursor:  nextCursor,
        count:   500,
        options: { include_personal_finance_category: true },
      });

      const d = response.data;
      added.push(...d.added.map(normalizeTx));
      modified.push(...d.modified.map(tx => ({ ...normalizeTx(tx), plaid_id: tx.transaction_id })));
      removed.push(...d.removed.map(r => r.transaction_id));
      nextCursor   = d.next_cursor;
      hasMore      = d.has_more;
      lastAccounts = d.accounts || [];
    }

    return res.status(200).json({
      added,
      modified,
      removed,
      next_cursor: nextCursor,
      added_count: added.length,
      accounts:    lastAccounts,
    });
  } catch (err) {
    console.error('Plaid sync-transactions error:', err?.response?.data || err.message);
    const errorCode = err?.response?.data?.error_code;
    if (errorCode === 'ITEM_LOGIN_REQUIRED') {
      return res.status(401).json({ error: 'ITEM_LOGIN_REQUIRED' });
    }
    if (errorCode === 'NO_ACCOUNTS') {
      return res.status(400).json({ error: 'No accounts found for this Item' });
    }
    return res.status(500).json({ error: 'Sync failed', detail: errorCode || err.message });
  }
}
