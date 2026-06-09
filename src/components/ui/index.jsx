import { useState } from 'react';
import { ICON_MAP } from '../../icons';
import { fmtK, fmtDateShort } from '../../utils/fmt';
import { DEFAULT_CATEGORIES, EMPLOYER_TYPES } from '../../utils/calc';

// ── Eyebrow ──────────────────────────────────────────────────
export const Eyebrow = ({ children, style }) => (
  <div className="mm-eyebrow" style={style}>{children}</div>
);

// ── Big display number (Instrument Serif) ────────────────────
export const BigNumber = ({ value, size = 'lg', prefix = '$', cents = true, style }) => {
  const abs   = Math.abs(value);
  const whole = Math.floor(abs);
  const c     = Math.round((abs - whole) * 100).toString().padStart(2, '0');
  return (
    <div className={size === 'lg' ? 'mm-number-lg' : 'mm-number-md'} style={{ whiteSpace: 'nowrap', ...style }}>
      <span style={{ opacity: 0.6, fontSize: '0.55em', marginRight: 2 }}>{prefix}</span>
      <span>{value < 0 ? '−' : ''}{whole.toLocaleString('en-CA')}</span>
      {cents && <span style={{ opacity: 0.5, fontSize: '0.5em' }}>.{c}</span>}
    </div>
  );
};

// ── Sparkline ────────────────────────────────────────────────
export const Sparkline = ({ data, width = 120, height = 32, color = 'var(--mm-acid)', fill = false }) => {
  if (!data?.length) return null;
  const max  = Math.max(...data, 1);
  const min  = Math.min(...data, 0);
  const range = max - min || 1;
  const step  = width / (data.length - 1 || 1);
  const pts   = data.map((v, i) => [i * step, height - ((v - min) / range) * (height - 2) - 1]);
  const d     = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const fillD = fill ? `${d} L ${width} ${height} L 0 ${height} Z` : null;
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {fill && <path d={fillD} fill={color} opacity="0.15" />}
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ── Screen header ────────────────────────────────────────────
export const ScreenHeader = ({ title, subtitle, right, onBack }) => (
  <div style={{ padding: '8px 20px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
    {onBack && (
      <button onClick={onBack} style={{ width: 36, height: 36, borderRadius: 999, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
    )}
    <div style={{ flex: 1 }}>
      {subtitle && <Eyebrow>{subtitle}</Eyebrow>}
      <div className="mm-display" style={{ fontSize: 28, lineHeight: 1.1, marginTop: subtitle ? 4 : 0 }}>{title}</div>
    </div>
    {right}
  </div>
);

// ── Category dot icon ────────────────────────────────────────
export const CategoryDot = ({ cat, size = 28 }) => {
  const c = DEFAULT_CATEGORIES[cat];
  if (!c) return (
    <div style={{ width: size, height: size, borderRadius: size / 2.5, background: 'var(--mm-surface-2)', flexShrink: 0 }} />
  );
  const IconComp = ICON_MAP[c.icon];
  return (
    <div style={{ width: size, height: size, borderRadius: size / 2.5, background: c.color + '22', color: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {IconComp && <IconComp size={size * 0.58} />}
    </div>
  );
};

// ── Shift type badge ─────────────────────────────────────────
export const ShiftTypeBadge = ({ type, size = 28 }) => {
  // Fallback to security (not event — event type removed)
  const t = EMPLOYER_TYPES[type] || EMPLOYER_TYPES.security;
  const IconComp = ICON_MAP[t.icon];
  return (
    <div style={{ width: size, height: size, borderRadius: size / 2.5, background: t.color + '22', color: t.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {IconComp && <IconComp size={size * 0.56} />}
    </div>
  );
};

// ── Section head ─────────────────────────────────────────────
export const SectionHead = ({ title, count, onTap }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
      <div style={{ fontSize: 14, fontWeight: 600 }}>{title}</div>
      {count != null && <div style={{ fontSize: 11, color: 'var(--mm-ink-3)' }}>{count}</div>}
    </div>
    {onTap && (
      <button onClick={onTap} style={{ background: 'transparent', border: 'none', color: 'var(--mm-ink-3)', fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 2, fontFamily: 'var(--mm-sans)', fontWeight: 600 }}>
        See all
        <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
    )}
  </div>
);

// ── Transaction row ───────────────────────────────────────────
// onDelete: called to permanently delete (manual transactions only)
// onHide:   called to hide (Plaid transactions — re-sync would restore a true delete)
export const TxRow = ({ tx, isLast, onDelete, onHide }) => {
  const [confirmAction, setConfirmAction] = useState(null); // 'delete' | 'hide' | null
  const isIncome = tx.amount > 0;
  const canDelete = tx.manual === true;
  const canHide   = !tx.manual && tx.plaid_id;
  const showActions = canDelete || canHide;

  return (
    <div style={{ borderBottom: isLast ? 'none' : '1px solid var(--mm-line)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px' }}>
        {isIncome
          ? <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(107,224,135,0.15)', color: 'var(--mm-pos)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" /><polyline points="19 12 12 19 5 12" />
              </svg>
            </div>
          : <CategoryDot cat={tx.category} />
        }
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {tx.merchant}
            </div>
            {tx.manual && !tx.account && (
              <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.06em', color: 'var(--mm-ink-4)', background: 'var(--mm-surface-3)', padding: '1px 5px', borderRadius: 3, flexShrink: 0, textTransform: 'uppercase' }}>Manual</span>
            )}
            {tx.account === 'cash' && (
              <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.06em', color: '#6BE087', background: 'rgba(107,224,135,0.15)', padding: '1px 5px', borderRadius: 3, flexShrink: 0, textTransform: 'uppercase' }}>Cash</span>
            )}
          </div>
          <div style={{ fontSize: 11, color: 'var(--mm-ink-3)', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {isIncome && tx.payroll_for
              ? <><span style={{ color: 'var(--mm-acid)' }}>↳ {tx.payroll_for}</span> · {fmtDateShort(tx.date)}</>
              : <>{fmtDateShort(tx.date)} · {tx.method}</>
            }
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div className="mm-tnum" style={{ fontSize: 13, fontWeight: 600, color: isIncome ? 'var(--mm-pos)' : 'var(--mm-ink)' }}>
            {isIncome ? '+' : '−'}{fmtK(Math.abs(tx.amount))}
          </div>
          {showActions && !confirmAction && (
            <button
              onClick={() => setConfirmAction(canDelete ? 'delete' : 'hide')}
              style={{ background: 'none', border: 'none', color: 'var(--mm-ink-4)', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}
            >
              <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Confirm action row */}
      {confirmAction && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px 10px', background: 'var(--mm-surface-2)' }}>
          <span style={{ fontSize: 11, color: 'var(--mm-ink-3)', flex: 1 }}>
            {confirmAction === 'delete' ? 'Delete this transaction?' : 'Hide from this app? (Won\'t affect your bank)'}
          </span>
          <button
            onClick={() => { confirmAction === 'delete' ? onDelete?.() : onHide?.(); setConfirmAction(null); }}
            style={{ padding: '5px 10px', borderRadius: 6, background: 'rgba(255,107,92,0.15)', border: '1px solid rgba(255,107,92,0.3)', color: 'var(--mm-neg)', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}
          >
            {confirmAction === 'delete' ? 'Delete' : 'Hide'}
          </button>
          <button
            onClick={() => setConfirmAction(null)}
            style={{ padding: '5px 10px', borderRadius: 6, background: 'transparent', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-3)', fontSize: 11, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

// ── Goal row (compact, for Home screen preview) ───────────────
export const GoalRow = ({ goal }) => {
  const pct = Math.min((goal.current / goal.target) * 100, 100);
  return (
    <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-md)', padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 600, flex: 1 }}>{goal.name}</div>
        <div className="mm-tnum" style={{ fontSize: 12, color: 'var(--mm-ink-2)' }}>
          <span style={{ color: 'var(--mm-ink)' }}>{fmtK(goal.current)}</span>
          <span style={{ color: 'var(--mm-ink-4)' }}> / {fmtK(goal.target)}</span>
        </div>
      </div>
      <div className="mm-track">
        <div className="mm-track-fill" style={{ width: `${pct}%`, background: goal.color }} />
      </div>
      <div style={{ fontSize: 10.5, color: 'var(--mm-ink-3)' }}>{Math.round(pct)}% funded</div>
    </div>
  );
};
