import { useState, useCallback, useEffect } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { IconLink, IconWarn } from '../icons';

const API_BASE = import.meta.env.VITE_API_BASE || '';

// Fetches a link_token from our serverless function, then opens Plaid Link UI.
// On success, exchanges the public_token for an access_token and calls onSuccess.
export default function PlaidLinkButton({ onSuccess, onError }) {
  const [linkToken, setLinkToken] = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');

  // Step 1: get a link token from our backend
  const fetchLinkToken = async () => {
    setLoading(true);
    setError('');
    try {
      const res  = await fetch(`${API_BASE}/api/create-link-token`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create link token');
      setLinkToken(data.link_token);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      onError?.(err.message);
    }
  };

  // Step 2: when Plaid Link succeeds, exchange for access_token
  const handlePlaidSuccess = useCallback(async (publicToken) => {
    setLoading(true);
    setError('');
    try {
      const res  = await fetch(`${API_BASE}/api/exchange-token`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ public_token: publicToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Token exchange failed');
      onSuccess?.(data.access_token);
    } catch (err) {
      setError(err.message);
      onError?.(err.message);
    } finally {
      setLoading(false);
    }
  }, [onSuccess, onError]);

  const { open, ready } = usePlaidLink({
    token:     linkToken,
    onSuccess: (public_token) => handlePlaidSuccess(public_token),
    onExit:    () => { setLoading(false); setLinkToken(null); },
  });

  // Open Link as soon as it's ready — useEffect, not inline in render.
  // Inline calls cause double-open on React StrictMode re-renders.
  useEffect(() => {
    if (ready && linkToken) {
      open();
    }
  }, [ready, linkToken, open]);

  return (
    <div>
      <button
        onClick={fetchLinkToken}
        disabled={loading}
        style={{
          width: '100%', padding: '14px 16px', borderRadius: 'var(--mm-r-md)',
          background: loading ? 'var(--mm-surface-2)' : 'var(--mm-acid)',
          color: loading ? 'var(--mm-ink-3)' : 'var(--mm-acid-ink)',
          border: 'none', fontFamily: 'var(--mm-sans)', fontWeight: 600,
          fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          transition: 'all 0.2s',
        }}
      >
        <IconLink size={16} />
        {loading ? 'Connecting…' : 'Connect BMO via Plaid'}
      </button>
      {error && (
        <div style={{ marginTop: 8, fontSize: 12, color: 'var(--mm-neg)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <IconWarn size={13} /> {error}
        </div>
      )}
    </div>
  );
}
