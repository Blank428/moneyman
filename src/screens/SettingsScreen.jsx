import { useState } from 'react';import { useStore } from '../data/store';
import { ScreenHeader, Eyebrow } from '../components/ui';
import { IconLink, IconCheck, IconWarn, IconTrash } from '../icons';
import PlaidLinkButton from '../components/PlaidLink';

export default function SettingsScreen({ onNav }) {
  const { settings, setSetting, setBalance, syncPlaid, disconnectPlaid, connectPlaid, accounts } = useStore();
  const [balanceInput, setBalanceInput] = useState(String(settings.balance || ''));
  const [balanceSaved, setBalanceSaved] = useState(false);
  const [syncing,      setSyncing]      = useState(false);
  const [syncResult,   setSyncResult]   = useState(null);
  const [customTax,    setCustomTax]    = useState('');

  const bankConnected = settings.bank_connected || false;
  const lastSynced    = settings.last_synced
    ? new Date(settings.last_synced).toLocaleString('en-CA', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : null;

  const currentTaxPct = Math.round((settings.taxRate ?? 0.20) * 100);

  const handleSaveBalance = async () => {
    const val = parseFloat(balanceInput.replace(/[^0-9.]/g, ''));
    if (!isNaN(val)) {
      await setBalance(val);
      setBalanceSaved(true);
      setTimeout(() => setBalanceSaved(false), 2000);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    const result = await syncPlaid();
    setSyncing(false);
    setSyncResult(result);
    setTimeout(() => setSyncResult(null), 5000);
  };

  const handleSetCustomTax = () => {
    const v = parseFloat(customTax);
    if (!isNaN(v) && v > 0 && v <= 60) {
      setSetting('taxRate', v / 100);
      setCustomTax('');
    }
  };

  return (
    <div className="mm-scroll mm-safe-top mm-fade-up" style={{ paddingBottom: 40 }}>
      <ScreenHeader title="Settings" subtitle="Preferences" />

      {/* Bank connection */}
      <SettingSection title="Bank connection">
        {bankConnected ? (
          <div>
            <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-md)', padding: 14, display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(107,224,135,0.12)', color: 'var(--mm-pos)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <IconCheck size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>BMO connected via Plaid</div>
                <div style={{ fontSize: 11, color: 'var(--mm-ink-3)', marginTop: 2 }}>
                  {lastSynced ? `Last synced ${lastSynced}` : 'Connected · tap Sync to pull data'}
                </div>
              </div>
            </div>
            {/* Connected accounts list */}
            {accounts.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                {accounts.map(a => (
                  <div key={a.plaid_account_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 12px', background: 'var(--mm-surface-2)', borderRadius: 'var(--mm-r-md)', border: '1px solid var(--mm-line)' }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{a.name} ••{a.mask}</div>
                      <div style={{ fontSize: 10.5, color: 'var(--mm-ink-3)', marginTop: 1, textTransform: 'capitalize' }}>{a.subtype || a.type}</div>
                    </div>
                    <div className="mm-tnum" style={{ fontSize: 13, fontWeight: 600, color: a.type === 'credit' ? 'var(--mm-neg)' : 'var(--mm-ink)' }}>
                      ${(a.balance_current ?? 0).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleSync} disabled={syncing} style={{ flex: 1, padding: 11, borderRadius: 'var(--mm-r-md)', background: 'var(--mm-acid)', color: 'var(--mm-acid-ink)', border: 'none', fontSize: 13, fontWeight: 600, cursor: syncing ? 'not-allowed' : 'pointer', fontFamily: 'var(--mm-sans)', opacity: syncing ? 0.7 : 1 }}>
                {syncing ? 'Syncing…' : 'Sync now'}
              </button>
              <button onClick={disconnectPlaid} style={{ padding: '11px 14px', borderRadius: 'var(--mm-r-md)', background: 'transparent', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-3)', fontSize: 13, cursor: 'pointer', fontFamily: 'var(--mm-sans)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <IconTrash size={14} /> Disconnect
              </button>
            </div>
            {syncResult && (
              <div style={{ marginTop: 8, fontSize: 12, color: syncResult.error ? 'var(--mm-neg)' : 'var(--mm-pos)', display: 'flex', alignItems: 'center', gap: 6 }}>
                {syncResult.error
                  ? <><IconWarn size={13} /> {syncResult.error === 'ITEM_LOGIN_REQUIRED' ? 'BMO needs re-authentication — disconnect and reconnect.' : syncResult.error}</>
                  : <><IconCheck size={13} /> {syncResult.added > 0 ? `${syncResult.added} new transaction${syncResult.added !== 1 ? 's' : ''}` : 'Already up to date'}</>
                }
              </div>
            )}
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 12, color: 'var(--mm-ink-3)', marginBottom: 12, lineHeight: 1.5 }}>
              Connect your BMO account through Plaid to auto-sync transactions and balances. Your credentials go directly to Plaid — this app never sees them.
            </div>
            <PlaidLinkButton
              onSuccess={async (accessToken) => { await connectPlaid(accessToken); }}
              onError={(err) => console.error('Plaid error:', err)}
            />
          </div>
        )}
      </SettingSection>

      {/* Cash wallet */}
      <CashWalletSection />

      {/* Manual balance — shown in manual mode only */}
      {!bankConnected && (
        <SettingSection title="Manual balance">
          <div style={{ fontSize: 12, color: 'var(--mm-ink-3)', marginBottom: 10, lineHeight: 1.5 }}>
            Enter your BMO chequing balance until bank sync is set up.
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--mm-ink-3)', fontSize: 15 }}>$</span>
              <input className="mm-input" style={{ paddingLeft: 26 }} type="number" inputMode="decimal" value={balanceInput} onChange={e => { setBalanceInput(e.target.value); setBalanceSaved(false); }} placeholder="0.00" />
            </div>
            <button onClick={handleSaveBalance} style={{ padding: '0 18px', borderRadius: 'var(--mm-r-md)', background: balanceSaved ? 'rgba(107,224,135,0.15)' : 'var(--mm-acid)', color: balanceSaved ? 'var(--mm-pos)' : 'var(--mm-acid-ink)', border: 'none', fontFamily: 'var(--mm-sans)', fontWeight: 600, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.2s', flexShrink: 0 }}>
              {balanceSaved ? <><IconCheck size={14} /> Saved</> : 'Save'}
            </button>
          </div>
        </SettingSection>
      )}

      {/* Bills due day */}
      <SettingSection title="Bills due day">
        <div style={{ fontSize: 12, color: 'var(--mm-ink-3)', marginBottom: 10, lineHeight: 1.5 }}>
          Day of the month your rent and fixed bills are due. The app reserves more as the date approaches and less right after you've paid.
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          {[1, 7, 14, 15, 21, 28].map(d => {
            const current = settings.bills_due_day ?? 1;
            return (
              <button key={d} onClick={() => setSetting('bills_due_day', d)} style={{ padding: '9px 14px', borderRadius: 'var(--mm-r-md)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)', background: current === d ? 'var(--mm-acid)' : 'var(--mm-surface-2)', color: current === d ? 'var(--mm-acid-ink)' : 'var(--mm-ink-2)', border: current === d ? 'none' : '1px solid var(--mm-line)' }}>
                {d}{d === 1 ? 'st' : d === 21 ? 'st' : d === 7 ? 'th' : d === 14 ? 'th' : d === 15 ? 'th' : d === 28 ? 'th' : ''}
              </button>
            );
          })}
        </div>
        <div style={{ fontSize: 11, color: 'var(--mm-ink-4)', lineHeight: 1.5 }}>
          Not in the list? Change the 1st to whatever day your rent hits — it doesn't need to be exact.
        </div>
      </SettingSection>

      {/* Goals allocation */}
      <SettingSection title="Goals allocation">
        <div style={{ fontSize: 12, color: 'var(--mm-ink-3)', marginBottom: 10, lineHeight: 1.5 }}>
          Percentage of your free balance (after bills) earmarked for savings goals. Shown in the balance split on the home screen.
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          {[0, 5, 10, 15, 20].map(pct => {
            const currentPct = Math.round((settings.goals_pct ?? 10));
            return (
              <button key={pct} onClick={() => setSetting('goals_pct', pct)} style={{ flex: 1, padding: '10px 0', borderRadius: 'var(--mm-r-md)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)', background: currentPct === pct ? 'var(--mm-acid)' : 'var(--mm-surface-2)', color: currentPct === pct ? 'var(--mm-acid-ink)' : 'var(--mm-ink-2)', border: currentPct === pct ? 'none' : '1px solid var(--mm-line)' }}>
                {pct}%
              </button>
            );
          })}
        </div>
      </SettingSection>

      {/* Tax rate */}
      <SettingSection title="Tax rate estimate">
        <div style={{ fontSize: 12, color: 'var(--mm-ink-3)', marginBottom: 10 }}>
          Used to estimate net pay on booked shifts. Your actual rate depends on total annual income.
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          {[15, 20, 25, 30].map(rate => (
            <button key={rate} onClick={() => setSetting('taxRate', rate / 100)} style={{ flex: 1, padding: '10px 0', borderRadius: 'var(--mm-r-md)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)', background: currentTaxPct === rate ? 'var(--mm-acid)' : 'var(--mm-surface-2)', color: currentTaxPct === rate ? 'var(--mm-acid-ink)' : 'var(--mm-ink-2)', border: currentTaxPct === rate ? 'none' : '1px solid var(--mm-line)' }}>
              {rate}%
            </button>
          ))}
        </div>
        {/* Custom tax input */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <input className="mm-input" style={{ paddingRight: 30 }} type="number" inputMode="decimal" placeholder={`Custom (current: ${currentTaxPct}%)`} value={customTax} onChange={e => setCustomTax(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSetCustomTax()} />
            <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--mm-ink-3)', fontSize: 13 }}>%</span>
          </div>
          <button onClick={handleSetCustomTax} style={{ padding: '0 14px', height: 46, borderRadius: 'var(--mm-r-md)', background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-2)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)', flexShrink: 0 }}>Set</button>
        </div>
      </SettingSection>

      {/* Home hero */}
      <SettingSection title="Home screen hero">
        <div style={{ fontSize: 12, color: 'var(--mm-ink-3)', marginBottom: 10 }}>You can also tap the hero area on the home screen to cycle through modes.</div>
        <RadioGroup value={settings.home_hero || 'safe'} onChange={v => setSetting('home_hero', v)} options={[
          { value: 'safe',     label: 'Safe to spend' },
          { value: 'runway',   label: 'Runway' },
          { value: 'calendar', label: 'Booked income' },
        ]} />
      </SettingSection>

      {/* Budget strategy */}
      <SettingSection title="Budget strategy">
        <RadioGroup value={settings.budget_philosophy || 'envelopes'} onChange={v => setSetting('budget_philosophy', v)} options={[
          { value: 'envelopes',    label: 'Envelopes' },
          { value: 'percentages',  label: '50 / 30 / 20' },
          { value: 'pay_yourself', label: 'Pay yourself first' },
        ]} />
        <button onClick={() => onNav('budgets')} style={{ marginTop: 10, width: '100%', padding: '11px 14px', borderRadius: 'var(--mm-r-md)', background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-2)', fontSize: 12, fontWeight: 600, fontFamily: 'var(--mm-sans)', cursor: 'pointer', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          View & edit budget amounts <span style={{ color: 'var(--mm-ink-4)', fontSize: 16 }}>›</span>
        </button>
      </SettingSection>

      {/* Accent colour */}
      <SettingSection title="Accent colour">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {['#D4FF3A', '#FF9B6B', '#7BA7FF', '#6BE087', '#FF6B9E', '#C79EFF'].map(color => (
            <button key={color} onClick={() => setSetting('accent_color', color)} style={{ width: 36, height: 36, borderRadius: 999, background: color, border: settings.accent_color === color ? '3px solid var(--mm-ink)' : '3px solid transparent', cursor: 'pointer', flexShrink: 0 }} />
          ))}
        </div>
      </SettingSection>

      <div style={{ padding: '8px 20px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: 11, color: 'var(--mm-ink-4)' }}>MoneyMan v0.3.0 · personal build</div>
      </div>
    </div>
  );
}

const CashWalletSection = () => {
  const { settings, addToCashBalance, setCashBalance } = useStore();
  const cashBalance = settings.cash_balance ?? 0;
  const [mode,  setMode]  = useState(null); // 'add' | 'remove' | 'set' | null
  const [input, setInput] = useState('');

  const commit = async () => {
    const v = parseFloat(input);
    if (isNaN(v) || v < 0) return;
    if (mode === 'add')    await addToCashBalance(v);
    if (mode === 'remove') await addToCashBalance(-v);
    if (mode === 'set')    await setCashBalance(v);
    setMode(null);
    setInput('');
  };

  return (
    <SettingSection title="Cash wallet">
      <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-md)', padding: 14, marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--mm-ink-3)', marginBottom: 3 }}>Current cash balance</div>
          <div className="mm-tnum" style={{ fontSize: 22, fontWeight: 600, color: '#6BE087' }}>${cashBalance.toFixed(2)}</div>
        </div>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(107,224,135,0.12)', color: '#6BE087', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
          💵
        </div>
      </div>

      {mode ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--mm-ink-3)', whiteSpace: 'nowrap' }}>
            {mode === 'add' ? 'Add cash:' : mode === 'remove' ? 'Remove cash:' : 'Set balance to:'}
          </span>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--mm-ink-3)', fontSize: 14 }}>$</span>
            <input
              style={{ width: '100%', background: 'var(--mm-surface-2)', border: '1px solid var(--mm-acid)', borderRadius: 8, color: 'var(--mm-ink)', fontSize: 14, padding: '8px 10px 8px 24px', fontFamily: 'var(--mm-mono)', outline: 'none', boxSizing: 'border-box' }}
              type="number" inputMode="decimal" placeholder="0.00"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setMode(null); }}
              autoFocus
            />
          </div>
          <button onClick={commit} style={{ padding: '9px 14px', borderRadius: 8, background: 'var(--mm-acid)', color: 'var(--mm-acid-ink)', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)', flexShrink: 0 }}>Save</button>
          <button onClick={() => setMode(null)} style={{ padding: '9px', borderRadius: 8, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-3)', cursor: 'pointer', fontSize: 16, fontFamily: 'var(--mm-sans)', flexShrink: 0 }}>×</button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => { setInput(''); setMode('add'); }} style={{ flex: 1, padding: '10px 0', borderRadius: 'var(--mm-r-md)', background: 'rgba(107,224,135,0.12)', border: '1px solid rgba(107,224,135,0.25)', color: '#6BE087', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>+ Add cash</button>
          <button onClick={() => { setInput(''); setMode('remove'); }} style={{ flex: 1, padding: '10px 0', borderRadius: 'var(--mm-r-md)', background: 'rgba(255,107,92,0.08)', border: '1px solid rgba(255,107,92,0.2)', color: 'var(--mm-neg)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>− Remove</button>
          <button onClick={() => { setInput(String(cashBalance)); setMode('set'); }} style={{ padding: '10px 14px', borderRadius: 'var(--mm-r-md)', background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-3)', fontSize: 12, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>Set</button>
        </div>
      )}
    </SettingSection>
  );
};

const SettingSection = ({ title, children }) => (
  <div style={{ padding: '0 20px 24px' }}>
    <Eyebrow style={{ marginBottom: 12 }}>{title}</Eyebrow>
    {children}
  </div>
);

const RadioGroup = ({ value, onChange, options }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    {options.map(opt => (
      <button key={opt.value} onClick={() => onChange(opt.value)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 'var(--mm-r-md)', cursor: 'pointer', textAlign: 'left', background: value === opt.value ? 'var(--mm-acid-glow-faint)' : 'var(--mm-surface-2)', border: value === opt.value ? '1px solid var(--mm-acid-glow-mid)' : '1px solid var(--mm-line)', fontFamily: 'var(--mm-sans)' }}>
        <div style={{ width: 18, height: 18, borderRadius: 999, flexShrink: 0, border: `2px solid ${value === opt.value ? 'var(--mm-acid)' : 'var(--mm-line-2)'}`, background: value === opt.value ? 'var(--mm-acid)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {value === opt.value && <div style={{ width: 6, height: 6, borderRadius: 999, background: 'var(--mm-acid-ink)' }} />}
        </div>
        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--mm-ink)' }}>{opt.label}</span>
      </button>
    ))}
  </div>
);
