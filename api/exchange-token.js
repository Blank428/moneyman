// api/exchange-token.js
// Called after the user successfully connects their bank through Plaid Link.
// Exchanges the one-time public_token for a permanent access_token.
// The access_token is returned to the client and stored in IndexedDB.
// (Safe for a personal single-user app — never expose it publicly.)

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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { public_token } = req.body;
  if (!public_token) {
    return res.status(400).json({ error: 'public_token is required' });
  }

  try {
    const response = await plaidClient.itemPublicTokenExchange({ public_token });
    const { access_token, item_id } = response.data;
    return res.status(200).json({ access_token, item_id });
  } catch (err) {
    console.error('Plaid exchange-token error:', err?.response?.data || err.message);
    return res.status(500).json({ error: 'Failed to exchange token' });
  }
}
