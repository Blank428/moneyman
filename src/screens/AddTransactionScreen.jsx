import { useState } from 'react';
import { useStore } from '../data/store';
import { ScreenHeader, Eyebrow, CategoryDot } from '../components/ui';
import { isoToday } from '../utils/fmt';
import { DEFAULT_CATEGORIES } from '../utils/calc';

const EMPTY = {
  type:      'expense',
  account:   'bank',      // 'bank' | 'cash'
  merchant:  '',
  amount:    '',
  category:  'groceries',
  date:      isoToday(),
  method:    'Card',
  note:      '',
};

const METHODS = ['Card', 'Debit', 'Cash', 'Transfer', 'Other'];

export default function AddTransactionScreen({ onClose }) {
  const { addTransaction, addToCashBalance, settings } = useStore();
  const [form,   setForm]   = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setError(''); };

  const handleSave = async () => {
    if (!form.merchant.trim())                       { setError('Merchant / description is required'); return; }
    const amt = parseFloat(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0)      { setError('Enter a valid amount greater than $0'); return; }

    setSaving(true);
    try {
      const signedAmount = form.type === 'expense' ? -amt : amt;

      await addTransaction({
        date:     form.date,
        merchant: form.merchant.trim(),
        category: form.type === 'income' ? 'income' : form.category,
        amount:   parseFloat(signedAmount.toFixed(2)),
        method:   form.method,
        note:     form.note.trim() || undefined,
        manual:   true,
        account:  form.account === 'cash' ? 'cash' : undefined,
      });

      // Cash transactions update the cash wallet balance immediately
      if (form.account === 'cash') {
        await addToCashBalance(signedAmount);
      }

      onClose();
    } catch (e) {
      setError('Failed to save');
      setSaving(false);
    }
  };

  const cashBalance = settings.cash_balance ?? 0;

  return (
    <div className="mm-scroll mm-safe-top mm-sheet" style={{ paddingBottom: 40, background: 'var(--mm-bg)', minHeight: '100%' }}>
      <ScreenHeader title="Log transaction" onBack={onClose} />

      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Expense / Income toggle */}
        <div style={{ display: 'flex', padding: 3, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', borderRadius: 999, gap: 2 }}>
          {['expense', 'income'].map(t => (
            <button key={t} onClick={() => set('type', t)} style={{ flex: 1, padding: '10px 0', borderRadius: 999, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)', background: form.type === t ? (t === 'expense' ? 'var(--mm-neg)' : 'var(--mm-pos)') : 'transparent', color: form.type === t ? '#0A0A0A' : 'var(--mm-ink-3)', border: 'none', transition: 'all 0.15s' }}>
              {t === 'expense' ? '− Expense' : '+ Income'}
            </button>
          ))}
        </div>

        {/* Account toggle: Bank or Cash */}
        <div>
          <label className="mm-label">Account</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <AccountBtn
              label="Bank"
              sub="BMO · tracked by Plaid or manually"
              active={form.account === 'bank'}
              activeBg="rgba(212,255,58,0.1)"
              activeBorder="rgba(212,255,58,0.35)"
              activeColor="var(--mm-acid)"
              onSelect={() => set('account', 'bank')}
            />
            <AccountBtn
              label="Cash"
              sub={`Wallet · current $${cashBalance.toFixed(2)}`}
              active={form.account === 'cash'}
              activeBg="rgba(107,224,135,0.1)"
              activeBorder="rgba(107,224,135,0.35)"
              activeColor="#6BE087"
              onSelect={() => { set('account', 'cash'); set('method', 'Cash'); }}
            />
          </div>
        </div>

        {/* Amount */}
        <div>
          <label className="mm-label">Amount</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--mm-ink-3)', fontSize: 22, fontFamily: 'var(--mm-display)' }}>$</span>
            <input className="mm-input" style={{ paddingLeft: 30, fontSize: 22, fontFamily: 'var(--mm-display)', height: 60 }} type="number" inputMode="decimal" placeholder="0.00" value={form.amount} onChange={e => set('amount', e.target.value)} autoFocus />
          </div>
        </div>

        {/* Merchant / description */}
        <div>
          <label className="mm-label">{form.type === 'income' ? 'Source' : 'Merchant'}</label>
          <input className="mm-input" placeholder={form.type === 'income' ? 'e.g. Tips from shift' : 'e.g. Thrifty Foods'} value={form.merchant} onChange={e => set('merchant', e.target.value)} />
        </div>

        {/* Category (expenses only) */}
        {form.type === 'expense' && (
          <div>
            <label className="mm-label">Category</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {Object.entries(DEFAULT_CATEGORIES).map(([key, cat]) => {
                const active = form.category === key;
                return (
                  <button key={key} onClick={() => set('category', key)} style={{ padding: '10px 8px', borderRadius: 'var(--mm-r-md)', background: active ? cat.color + '22' : 'var(--mm-surface-2)', border: active ? `1px solid ${cat.color}55` : '1px solid var(--mm-line)', cursor: 'pointer', fontFamily: 'var(--mm-sans)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <CategoryDot cat={key} size={28} />
                    <span style={{ fontSize: 10.5, fontWeight: 600, color: active ? cat.color : 'var(--mm-ink-3)', textAlign: 'center', lineHeight: 1.2 }}>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Date */}
        <div>
          <label className="mm-label">Date</label>
          <input className="mm-input" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
        </div>

        {/* Method — hidden when Cash account (it's always cash) */}
        {form.account !== 'cash' && (
          <div>
            <label className="mm-label">Method</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {METHODS.filter(m => m !== 'Cash').map(m => (
                <button key={m} onClick={() => set('method', m)} style={{ padding: '8px 14px', borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)', background: form.method === m ? 'var(--mm-acid)' : 'var(--mm-surface-2)', color: form.method === m ? 'var(--mm-acid-ink)' : 'var(--mm-ink-2)', border: form.method === m ? 'none' : '1px solid var(--mm-line)' }}>
                  {m}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Note */}
        <div>
          <label className="mm-label">Note (optional)</label>
          <input className="mm-input" placeholder="Any extra detail" value={form.note} onChange={e => set('note', e.target.value)} />
        </div>

        {/* Cash wallet impact preview */}
        {form.account === 'cash' && form.amount && !isNaN(parseFloat(form.amount)) && (
          <div style={{ background: 'rgba(107,224,135,0.08)', border: '1px solid rgba(107,224,135,0.2)', borderRadius: 'var(--mm-r-md)', padding: 12 }}>
            <div style={{ fontSize: 11, color: 'var(--mm-ink-3)', marginBottom: 4 }}>Cash wallet after this</div>
            <div className="mm-tnum" style={{ fontSize: 16, fontWeight: 600, color: '#6BE087' }}>
              ${Math.max(0, cashBalance + (form.type === 'income' ? parseFloat(form.amount) : -parseFloat(form.amount))).toFixed(2)}
            </div>
          </div>
        )}

        {error && <div style={{ fontSize: 12, color: 'var(--mm-neg)' }}>{error}</div>}

        <button className="mm-btn mm-btn-acid" style={{ width: '100%', padding: 16, fontSize: 15, borderRadius: 'var(--mm-r-md)', opacity: saving ? 0.7 : 1 }} onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : `Save ${form.type}`}
        </button>

      </div>
    </div>
  );
}

const AccountBtn = ({ label, sub, active, activeBg, activeBorder, activeColor, onSelect }) => (
  <button onClick={onSelect} style={{ flex: 1, padding: '11px 12px', borderRadius: 'var(--mm-r-md)', background: active ? activeBg : 'var(--mm-surface-2)', border: active ? `1px solid ${activeBorder}` : '1px solid var(--mm-line)', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--mm-sans)' }}>
    <div style={{ fontSize: 13, fontWeight: 600, color: active ? activeColor : 'var(--mm-ink-2)', marginBottom: 3 }}>{label}</div>
    <div style={{ fontSize: 10.5, color: 'var(--mm-ink-4)', lineHeight: 1.3 }}>{sub}</div>
  </button>
);
