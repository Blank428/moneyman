import { useState } from 'react';
import { useStore } from '../data/store';
import { Eyebrow, BigNumber, SectionHead, TxRow, GoalRow, ShiftTypeBadge } from '../components/ui';
import { fmtK, fmtDateShort, getGreeting, getDayLabel } from '../utils/fmt';
import { EMPLOYER_TYPES, DEFAULT_CATEGORIES } from '../utils/calc';
import { IconWarn, IconChevron, IconSettings } from '../icons';

const HERO_MODES = ['safe', 'runway', 'calendar'];

export default function HomeScreen({ onNav, onAddShift }) {
  const { shifts, transactions, goals, settings, derived, setSetting, syncPlaid } = useStore();
  const [syncing, setSyncing] = useState(false);

  const hero          = settings.home_hero  || 'safe';
  const bankConnected = settings.bank_connected || false;
  const bankName      = settings.bank_name      || 'BMO';
  const booked        = shifts.filter(s => s.status === 'booked');
  const visibleTxns   = transactions.filter(t => !t.hidden);
  const categories    = settings.categories ?? DEFAULT_CATEGORIES;

  const cycleHero = () => {
    const next = HERO_MODES[(HERO_MODES.indexOf(hero) + 1) % HERO_MODES.length];
    setSetting('home_hero', next);
  };

  const handleSyncTap = async () => {
    if (!bankConnected || syncing) return;
    setSyncing(true);
    await syncPlaid();
    setSyncing(false);
  };

  // First-launch onboarding — no data, no bank
  const isBlank = shifts.length === 0 && transactions.length === 0 && !bankConnected;

  return (
    <div className="mm-scroll mm-safe-top mm-fade-up" style={{ paddingBottom: 20 }}>

      {/* Top bar */}
      <div style={{ padding: '12px 20px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--mm-acid)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--mm-display)', color: 'var(--mm-acid-ink)', fontSize: 18, flexShrink: 0 }}>M</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>{getGreeting()}</div>
            <div style={{ fontSize: 11, color: 'var(--mm-ink-3)', whiteSpace: 'nowrap' }}>{getDayLabel()}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <button
            onClick={handleSyncTap}
            disabled={!bankConnected || syncing}
            title={bankConnected ? 'Tap to sync' : 'Connect bank in Settings'}
            style={{ cursor: bankConnected ? 'pointer' : 'default', background: 'none', border: 'none', padding: 0 }}
          >
            <div className={'mm-bank-badge' + (bankConnected ? '' : ' mm-bank-badge-disconnected')} style={{ opacity: syncing ? 0.6 : 1, transition: 'opacity 0.2s' }}>
              {syncing ? 'Syncing…' : bankConnected ? `${bankName} linked` : 'Manual mode'}
            </div>
          </button>
          <button onClick={() => onNav('settings')} style={{ width: 32, height: 32, borderRadius: 999, background: 'transparent', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
            <IconSettings size={15} />
          </button>
        </div>
      </div>

      {/* Onboarding card — shown when app is completely empty */}
      {isBlank && (
        <div style={{ margin: '16px 20px 0' }}>
          <div style={{ background: 'linear-gradient(135deg, rgba(212,255,58,0.08), rgba(212,255,58,0.02))', border: '1px solid rgba(212,255,58,0.2)', borderRadius: 'var(--mm-r-lg)', padding: 18 }}>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Welcome to MoneyMan</div>
            <div style={{ fontSize: 12, color: 'var(--mm-ink-2)', lineHeight: 1.5, marginBottom: 14 }}>
              Connect your bank to auto-sync transactions, or start logging shifts and spending manually.
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => onNav('settings')} className="mm-btn mm-btn-acid" style={{ padding: '10px 16px', fontSize: 12, borderRadius: 'var(--mm-r-md)' }}>Connect bank</button>
              <button onClick={onAddShift} className="mm-btn mm-btn-ghost" style={{ padding: '9px 15px', fontSize: 12, borderRadius: 'var(--mm-r-md)' }}>Log a shift</button>
            </div>
          </div>
        </div>
      )}

      {/* Hero — tappable to cycle between modes */}
      <div style={{ position: 'relative', padding: '28px 20px 20px' }}>
        <div className="mm-acid-glow" style={{ top: -20, left: '50%', transform: 'translateX(-50%)' }} />
        <button onClick={cycleHero} style={{ position: 'relative', width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'center', color: 'var(--mm-ink)' }}>
          {hero === 'safe'     && <HeroSafe     derived={derived} settings={settings} />}
          {hero === 'runway'   && <HeroRunway   derived={derived} />}
          {hero === 'calendar' && <HeroCalendar booked={booked} settings={settings} />}
          {/* Mode dots */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 16 }}>
            {HERO_MODES.map(m => (
              <div key={m} style={{ width: m === hero ? 16 : 5, height: 5, borderRadius: 999, background: m === hero ? 'var(--mm-acid)' : 'var(--mm-line-2)', transition: 'all 0.2s' }} />
            ))}
          </div>
        </button>
      </div>

      {/* Balance strip */}
      <div style={{ padding: '0 20px 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          <BalanceCell
            label="Balance"
            value={fmtK((derived.balance || 0))}
            tone="ink"
            sub={(derived.cash_balance || 0) > 0
              ? `${fmtK(derived.bmo_balance || 0)} bank · ${fmtK(derived.cash_balance || 0)} cash`
              : undefined}
          />
          <BalanceCell
            label="Bills reserved"
            value={fmtK(derived.bills_reserved || 0)}
            tone="muted"
            sub={derived.days_until_due != null ? `${derived.days_until_due}d until due` : undefined}
          />
          <BalanceCell label="Runway" value={`${derived.runway_weeks || 0} wk`} tone="muted" />
        </div>
      </div>

      {/* Flow ribbon */}
      <div style={{ padding: '0 20px 24px' }}>
        <Eyebrow style={{ marginBottom: 10 }}>Your balance, allocated</Eyebrow>
        <FlowRibbon flow={derived.flow || {}} goalsPct={settings.goals_pct ?? 10} onEditSplits={() => onNav('budgets')} />
      </div>

      {/* Nudge banner */}
      <NudgeBanner transactions={visibleTxns} categories={categories} />

      {/* Upcoming shifts */}
      {booked.length > 0 && (
        <div style={{ padding: '0 20px 20px' }}>
          <SectionHead title="Upcoming shifts" count={booked.length} onTap={() => onNav('shifts')} />
          <div style={{ display: 'flex', gap: 10, overflowX: 'auto', padding: '4px 0 2px', marginRight: -20 }}>
            {booked.slice(0, 5).map(s => <UpcomingShiftCard key={s.id} shift={s} />)}
            <div style={{ width: 20, flexShrink: 0 }} />
          </div>
        </div>
      )}

      {/* Recent activity */}
      <div style={{ padding: '0 20px 20px' }}>
        <SectionHead title="Recent activity" onTap={() => onNav('spending')} />
        {visibleTxns.length > 0 ? (
          <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-lg)', overflow: 'hidden' }}>
            {visibleTxns.slice(0, 5).map((t, i) => (
              <TxRow key={t.id} tx={t} isLast={i === Math.min(4, visibleTxns.length - 1)} />
            ))}
          </div>
        ) : (
          <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--mm-ink-4)', fontSize: 12 }}>
            No transactions yet · connect your bank or add manually
          </div>
        )}
      </div>

      {/* Goals preview — always shown */}
      <div style={{ padding: '0 20px 40px' }}>
        <SectionHead title="Goals" count={goals.length > 0 ? goals.length : undefined} onTap={() => onNav('goals')} />
        {goals.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {goals.slice(0, 2).map(g => <GoalRow key={g.id} goal={g} />)}
            {goals.length > 2 && (
              <button onClick={() => onNav('goals')} style={{ background: 'none', border: 'none', color: 'var(--mm-ink-4)', fontSize: 12, cursor: 'pointer', textAlign: 'center', padding: '6px 0', fontFamily: 'var(--mm-sans)' }}>
                +{goals.length - 2} more goal{goals.length - 2 !== 1 ? 's' : ''}
              </button>
            )}
          </div>
        ) : (
          <div style={{ padding: '16px 14px', background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: 'var(--mm-ink-3)' }}>No goals yet</span>
            <button onClick={() => onNav('goals')} style={{ padding: '6px 12px', borderRadius: 999, background: 'var(--mm-acid)', color: 'var(--mm-acid-ink)', border: 'none', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>Add one</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Hero variants ────────────────────────────────────────────
const HeroSafe = ({ derived, settings }) => {
  const goalsPct = settings.goals_pct ?? 10;
  return (
    <div>
      <Eyebrow style={{ marginBottom: 12 }}>Safe to spend this week</Eyebrow>
      <BigNumber value={derived.safe_to_spend_week || 0} cents={false} />
      <div style={{ marginTop: 10, fontSize: 12, color: 'var(--mm-ink-3)', display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
        <span className="mm-tnum">{fmtK(derived.safe_to_spend_day || 0)}<span style={{ color: 'var(--mm-ink-4)' }}> /day</span></span>
        <span style={{ color: 'var(--mm-line-2)' }}>·</span>
        <span>{fmtK(derived.safe_total || 0)} available</span>
        {goalsPct > 0 && <><span style={{ color: 'var(--mm-line-2)' }}>·</span><span>Savings locked</span></>}
      </div>
    </div>
  );
};

const HeroRunway = ({ derived }) => {
  const weeks    = derived.runway_weeks || 0;
  const pct      = Math.min(weeks / 12, 1) * 100;
  const barColor = weeks < 3 ? 'var(--mm-neg)' : weeks < 6 ? 'var(--mm-warn)' : 'var(--mm-acid)';
  return (
    <div>
      <Eyebrow style={{ marginBottom: 12 }}>Runway at current spend</Eyebrow>
      <div className="mm-number-lg">
        <span>{weeks}</span>
        <span style={{ opacity: 0.5, fontSize: '0.42em', marginLeft: 6 }}>weeks</span>
      </div>
      <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
        <div style={{ width: 220, height: 6, background: 'var(--mm-surface-3)', borderRadius: 999, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, width: `${pct}%`, background: barColor, borderRadius: 999 }} />
        </div>
      </div>
      <div style={{ marginTop: 10, fontSize: 12, color: 'var(--mm-ink-3)' }}>if zero income from now · last 30d spend rate</div>
    </div>
  );
};

const HeroCalendar = ({ booked, settings }) => {
  const taxRate = settings.taxRate ?? 0.20;
  const total   = booked.reduce((s, x) => s + x.hours * x.rate * (1 - taxRate), 0);
  return (
    <div>
      <Eyebrow style={{ marginBottom: 12 }}>Booked · net after {Math.round(taxRate * 100)}% tax est.</Eyebrow>
      <BigNumber value={total} cents={false} />
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 12 }}>
        {booked.map(s => (
          <div key={s.id} style={{ width: 8, height: 28, borderRadius: 3, background: (EMPLOYER_TYPES[s.type] || EMPLOYER_TYPES.security).color }} />
        ))}
      </div>
      <div style={{ marginTop: 8, fontSize: 12, color: 'var(--mm-ink-3)' }}>
        {booked.length} shift{booked.length !== 1 ? 's' : ''} · {booked.reduce((s, x) => s + x.hours, 0)}h total
      </div>
    </div>
  );
};

// ── Balance cell ─────────────────────────────────────────────
const BalanceCell = ({ label, value, tone, sub }) => (
  <div className="mm-card" style={{ padding: '12px 14px' }}>
    <div style={{ fontSize: 10, color: 'var(--mm-ink-3)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>{label}</div>
    <div className="mm-tnum" style={{ fontSize: 18, fontWeight: 600, marginTop: 4, color: tone === 'ink' ? 'var(--mm-ink)' : 'var(--mm-ink-2)' }}>{value}</div>
    {sub && <div style={{ fontSize: 9.5, color: 'var(--mm-ink-4)', marginTop: 2, letterSpacing: '0.02em' }}>{sub}</div>}
  </div>
);

const FlowRibbon = ({ flow, goalsPct, onEditSplits }) => {
  const W = 330, H = 168;
  const bal   = flow.balance  || 0;
  const bmo   = flow.bmo      || 0;
  const cash  = flow.cash     || 0;
  const safe  = flow.safe     || 0;
  const bills = flow.bills    || 0;
  const goals = flow.goals    || 0;
  const pct   = flow.goalsPct ?? goalsPct;

  // Smaller source circle
  const cx = 52, cy = H / 2, r = 34;
  const gx = 200, gw = 124, gh = 34;
  const gy = [30, 84, 138];

  const mx = cx + r; // 86
  const pathTop = `M${mx},${cy} C${mx + 52},${cy} ${gx - 10},${gy[0]} ${gx},${gy[0]}`;
  const pathMid = `M${mx},${cy} L${gx},${gy[1]}`;
  const pathBot = `M${mx},${cy} C${mx + 52},${cy} ${gx - 10},${gy[2]} ${gx},${gy[2]}`;

  const total = Math.max(safe + bills + goals, 1);
  // More allocation = faster-moving dashes + more opaque. Gives visual weight to each flow.
  const flowProps = (amount) => {
    const ratio  = amount / total;
    const duration = (3.6 - ratio * 2).toFixed(2) + 's'; // 3.6s (small) → 1.6s (large)
    const opacity  = (0.35 + ratio * 0.5).toFixed(2);     // 0.35 (small) → 0.85 (large)
    return { duration, opacity };
  };

  const safeProps  = flowProps(safe);
  const billsProps = flowProps(bills);
  const goalsProps = flowProps(goals);

  const gates = [
    { label: 'SPENDABLE',      value: fmtK(safe),  color: 'var(--mm-acid)', path: pathTop, y: gy[0], fp: safeProps  },
    { label: 'BILLS RESERVE',   value: fmtK(bills), color: '#9EA5FF',         path: pathMid, y: gy[1], fp: billsProps },
    { label: `GOALS · ${pct}%`, value: fmtK(goals), color: '#6BE087',         path: pathBot, y: gy[2], fp: goalsProps },
  ];

  const hasCash = cash > 0;

  return (
    <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-lg)', padding: '14px 14px 10px', overflow: 'hidden' }}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', overflow: 'visible' }}>
        {gates.map((g, i) => (
          <path key={i} d={g.path} fill="none" stroke={g.color}
            strokeOpacity={g.fp.opacity}
            strokeWidth="1.5" strokeLinecap="round"
            className="mm-flow-path"
            style={{ animationDuration: g.fp.duration }}
          />
        ))}

        {/* Source circle — smaller */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--mm-acid)" strokeWidth="1.5" strokeOpacity="0.7" />
        <text x={cx} y={cy - (hasCash ? 8 : 4)} textAnchor="middle" fontFamily="var(--mm-display)" fontSize="15" fill="var(--mm-acid)">
          {fmtK(bal)}
        </text>
        <text x={cx} y={cy + (hasCash ? 6 : 9)} textAnchor="middle" fontSize="7" fill="var(--mm-ink-3)" letterSpacing="0.07em">BALANCE</text>
        {hasCash && (
          <text x={cx} y={cy + 17} textAnchor="middle" fontSize="6.5" fill="var(--mm-ink-4)" letterSpacing="0.04em">
            {`${fmtK(bmo)}+${fmtK(cash)}`}
          </text>
        )}

        {gates.map((g, i) => (
          <g key={i}>
            <rect x={gx} y={g.y - gh / 2} width={gw} height={gh} rx="7" ry="7"
              fill="var(--mm-surface-2)" stroke={g.color} strokeOpacity="0.25" strokeWidth="1" />
            <text x={gx + 10} y={g.y - 3} fontSize="7.5" fill="var(--mm-ink-4)"
              letterSpacing="0.06em" fontFamily="var(--mm-sans)" fontWeight="600">{g.label}</text>
            <text x={gx + 10} y={g.y + 12} fontFamily="var(--mm-mono)" fontSize="13"
              fill={g.color} fontWeight="600">{g.value}</text>
          </g>
        ))}
      </svg>

      <div style={{ marginTop: 4, paddingTop: 10, borderTop: '1px solid var(--mm-line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'var(--mm-ink-3)' }}>Based on your current balance</span>
        <button onClick={onEditSplits} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'var(--mm-sans)', fontSize: 11, color: 'var(--mm-acid)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
          Edit splits <IconChevron size={11} />
        </button>
      </div>
    </div>
  );
};

// ── Nudge banner — reads from real category budgets ───────────
const NudgeBanner = ({ transactions, categories }) => {
  const thirtyDaysAgo = (() => { const d = new Date(); d.setDate(d.getDate() - 30); return d.toISOString().slice(0, 10); })();

  const catSpent = {};
  transactions
    .filter(t => t.amount < 0 && t.date >= thirtyDaysAgo)
    .forEach(t => { catSpent[t.category] = (catSpent[t.category] || 0) + Math.abs(t.amount); });

  const worst = Object.entries(catSpent)
    .map(([k, spent]) => {
      const cat = categories[k];
      if (!cat || spent <= cat.budget) return null;
      return { label: cat.label, pct: Math.round((spent / cat.budget) * 100), over: Math.round(spent - cat.budget) };
    })
    .filter(Boolean)
    .sort((a, b) => b.pct - a.pct)[0];

  if (!worst) return null;

  return (
    <div style={{ padding: '0 20px 20px' }}>
      <div style={{ background: 'linear-gradient(135deg, rgba(255,107,92,0.08), rgba(255,107,92,0.02))', border: '1px solid rgba(255,107,92,0.2)', borderRadius: 'var(--mm-r-lg)', padding: 14, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <div style={{ color: 'var(--mm-neg)', flexShrink: 0, marginTop: 2 }}><IconWarn size={18} /></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{worst.label} is {worst.pct}% of budget</div>
          <div style={{ fontSize: 12, color: 'var(--mm-ink-2)', lineHeight: 1.45 }}>${worst.over} over this month.</div>
        </div>
      </div>
    </div>
  );
};

// ── Upcoming shift card ───────────────────────────────────────
const UpcomingShiftCard = ({ shift }) => {
  const t     = EMPLOYER_TYPES[shift.type] || EMPLOYER_TYPES.security;
  const gross = shift.hours * shift.rate;
  return (
    <div style={{ width: 150, flexShrink: 0, background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-md)', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <ShiftTypeBadge type={shift.type} size={26} />
        <span style={{ fontSize: 10, color: t.color, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{t.label}</span>
      </div>
      <div>
        <div style={{ fontSize: 12, fontWeight: 600 }}>{shift.employer}</div>
        <div style={{ fontSize: 10.5, color: 'var(--mm-ink-3)', marginTop: 2 }}>{fmtDateShort(shift.date)} · {shift.start}</div>
      </div>
      <div className="mm-hr" />
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <span className="mm-tnum" style={{ fontSize: 14, fontWeight: 600 }}>{fmtK(gross)}</span>
        <span style={{ fontSize: 10, color: 'var(--mm-ink-3)' }}>{shift.hours}h</span>
      </div>
    </div>
  );
};
