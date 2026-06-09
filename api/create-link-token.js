// api/create-link-token.js
// Called by the frontend to start the Plaid Link flow.
// Returns a short-lived link_token the Plaid Link SDK uses to open the bank login UI.

import { Configuration, PlaidApi, PlaidEnvironments, Products, CountryCode } from 'plaid';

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
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const response = await plaidClient.linkTokenCreate({
      user: { client_user_id: 'moneyman-user' },
      client_name: 'MoneyMan',
      products: [Products.Transactions],
      country_codes: [CountryCode.Ca],   // Canada
      language: 'en',
    });

    return res.status(200).json({ link_token: response.data.link_token });
  } catch (err) {
    console.error('Plaid create-link-token error:', err?.response?.data || err.message);
    return res.status(500).json({ error: 'Failed to create link token' });
  }
}
