import { useState } from 'react';
import { useStore } from '../data/store';
import { ScreenHeader, Eyebrow, CategoryDot } from '../components/ui';
import { fmtK } from '../utils/fmt';
import { DEFAULT_CATEGORIES } from '../utils/calc';
import { IconSpark, IconEdit, IconCheck } from '../icons';

const PHIL_LABELS   = { envelopes: 'Envelopes', percentages: '50 / 30 / 20', pay_yourself: 'Pay yourself first' };
const PHIL_EXPLAIN  = {
  envelopes:    'Every dollar gets a named envelope before you spend. Over-budget categories show in red.',
  percentages:  'Each deposit auto-splits: 50% needs, 30% wants, 20% savings.',
  pay_yourself: 'Savings come first, off the top, before anything else.',
};

export default function BudgetsScreen({ onNav }) {
  const { settings, transactions, goals, derived, setCategoryBudget } = useStore();
  const philosophy = settings.budget_philosophy || 'envelopes';
  const categories = settings.categories ?? DEFAULT_CATEGORIES;

  const cutoff   = (() => { const d = new Date(); d.setDate(d.getDate() - 30); return d.toISOString().slice(0, 10); })();
  const catSpent = {};
  transactions
    .filter(t => t.amount < 0 && t.date >= cutoff && !t.hidden)
    .forEach(t => { catSpent[t.category] = (catSpent[t.category] || 0) + Math.abs(t.amount); });

  const totalGoalsSaved = goals.reduce((s, g) => s + g.current, 0);

  return (
    <div className="mm-scroll mm-safe-top mm-fade-up" style={{ paddingBottom: 40 }}>
      <ScreenHeader title="Budgets" subtitle={`Strategy · ${PHIL_LABELS[philosophy]}`} />

      {/* Philosophy explainer */}
      <div style={{ padding: '0 20px 16px' }}>
        <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-lg)', padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--mm-acid-glow)', color: 'var(--mm-acid)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <IconSpark size={18} />
          </div>
          <div style={{ flex: 1, fontSize: 12.5, color: 'var(--mm-ink-2)', lineHeight: 1.4 }}>
            {PHIL_EXPLAIN[philosophy]}
          </div>
        </div>
      </div>

      {/* Allocation viz */}
      {philosophy === 'envelopes'    && <EnvelopesView catSpent={catSpent} categories={categories} monthIncome={derived.month_income || 0} totalGoalsSaved={totalGoalsSaved} />}
      {philosophy === 'percentages'  && <PercentagesView />}
      {philosophy === 'pay_yourself' && <PayYourselfView goals={goals} />}

      {/* Fixed categories */}
      <div style={{ padding: '24px 20px 20px' }}>
        <Eyebrow style={{ marginBottom: 10 }}>Fixed monthly</Eyebrow>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {Object.entries(categories)
            .filter(([, c]) => c.kind === 'fixed')
            .map(([k, c]) => (
              <BudgetRow key={k} catKey={k} cat={c} spent={catSpent[k] || 0} onSaveBudget={v => setCategoryBudget(k, v)} />
            ))}
        </div>
      </div>

      {/* Flex categories */}
      <div style={{ padding: '0 20px 24px' }}>
        <Eyebrow style={{ marginBottom: 10 }}>Flex spending</Eyebrow>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {Object.entries(categories)
            .filter(([, c]) => c.kind === 'flex')
            .map(([k, c]) => (
              <BudgetRow key={k} catKey={k} cat={c} spent={catSpent[k] || 0} onSaveBudget={v => setCategoryBudget(k, v)} />
            ))}
        </div>
      </div>
    </div>
  );
}

// ── Envelope viz ──────────────────────────────────────────────
const EnvelopesView = ({ catSpent, categories, monthIncome, totalGoalsSaved }) => {
  const totalBudget = Object.values(categories).reduce((s, c) => s + c.budget, 0);
  return (
    <div style={{ padding: '0 20px 8px' }}>
      <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-lg)', padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
          <Eyebrow>Monthly allocation</Eyebrow>
          {monthIncome > 0 && <span style={{ fontSize: 11, color: 'var(--mm-ink-3)' }}>{fmtK(monthIncome)} this month</span>}
        </div>
        <div style={{ display: 'flex', height: 36, borderRadius: 8, overflow: 'hidden', marginBottom: 14, gap: 1 }}>
          {Object.values(categories).map((c, i) => (
            <div key={i} style={{ flex: c.budget, background: c.color, minWidth: 4 }} />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {Object.entries(categories).map(([k, c]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
              <span className="mm-dot" style={{ background: c.color }} />
              <span style={{ color: 'var(--mm-ink-2)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.label}</span>
              <span className="mm-tnum" style={{ color: 'var(--mm-ink-3)' }}>{fmtK(c.budget)}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--mm-line)', fontSize: 11, color: 'var(--mm-ink-3)', display: 'flex', justifyContent: 'space-between' }}>
          <span>Total budgeted</span>
          <span className="mm-tnum" style={{ color: 'var(--mm-ink)' }}>{fmtK(totalBudget)}/mo</span>
        </div>
      </div>
    </div>
  );
};

const PercentagesView = () => (
  <div style={{ padding: '0 20px 8px' }}>
    <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-lg)', padding: 16 }}>
      <Eyebrow style={{ marginBottom: 14 }}>Per-deposit auto-split</Eyebrow>
      <div style={{ display: 'flex', gap: 8 }}>
        {[
          { pct: 50, label: 'Needs',   color: '#9EA5FF', sub: 'Rent, groceries, transport' },
          { pct: 30, label: 'Wants',   color: '#FF9B6B', sub: 'Eating out, going out'      },
          { pct: 20, label: 'Savings', color: 'var(--mm-acid)', sub: 'Goals + buffer'      },
        ].map(x => (
          <div key={x.label} style={{ flex: x.pct, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ height: 80, background: x.color, borderRadius: 8, display: 'flex', alignItems: 'flex-end', padding: 10 }}>
              <span style={{ fontFamily: 'var(--mm-display)', fontSize: 26, color: '#0A0A0A', lineHeight: 1 }}>{x.pct}%</span>
            </div>
            <div style={{ fontSize: 11, fontWeight: 600 }}>{x.label}</div>
            <div style={{ fontSize: 10, color: 'var(--mm-ink-3)', lineHeight: 1.3 }}>{x.sub}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const PayYourselfView = ({ goals }) => (
  <div style={{ padding: '0 20px 8px' }}>
    <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-lg)', padding: 16 }}>
      <Eyebrow style={{ marginBottom: 10 }}>Your savings goals</Eyebrow>
      {goals.length === 0
        ? <div style={{ fontSize: 12, color: 'var(--mm-ink-3)' }}>No goals set up yet — create goals to track savings.</div>
        : goals.map(g => (
            <div key={g.id} style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 10, borderTop: '1px solid var(--mm-line)', marginTop: 10 }}>
              <div style={{ width: 6, height: 24, borderRadius: 3, background: g.color, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 13 }}>{g.name}</span>
              <span className="mm-tnum" style={{ fontSize: 12, color: 'var(--mm-ink-2)' }}>{fmtK(g.current)} / {fmtK(g.target)}</span>
            </div>
          ))
      }
    </div>
  </div>
);

// ── Budget row with inline edit ───────────────────────────────
const BudgetRow = ({ catKey, cat, spent, onSaveBudget }) => {
  const [editing,  setEditing]  = useState(false);
  const [budgetIn, setBudgetIn] = useState(String(cat.budget));
  const pct  = Math.min((spent / cat.budget) * 100, 120);
  const over = spent > cat.budget;

  const handleSave = () => {
    const v = parseFloat(budgetIn);
    if (!isNaN(v) && v > 0) onSaveBudget(v);
    setEditing(false);
  };

  return (
    <div className="mm-card" style={{ padding: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <CategoryDot cat={catKey} size={32} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{cat.label}</span>
            {editing ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 13, color: 'var(--mm-ink-3)' }}>$</span>
                <input
                  style={{ width: 70, background: 'var(--mm-surface-3)', border: '1px solid var(--mm-acid)', borderRadius: 6, color: 'var(--mm-ink)', fontSize: 13, padding: '3px 6px', fontFamily: 'var(--mm-mono)', outline: 'none' }}
                  type="number"
                  value={budgetIn}
                  onChange={e => setBudgetIn(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false); }}
                  autoFocus
                />
                <button onClick={handleSave} style={{ background: 'none', border: 'none', color: 'var(--mm-pos)', cursor: 'pointer', padding: 2 }}>
                  <IconCheck size={16} />
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="mm-tnum" style={{ fontSize: 11.5, color: over ? 'var(--mm-neg)' : 'var(--mm-ink-3)' }}>
                  {over ? `$${Math.round(spent - cat.budget)} over` : `${fmtK(cat.budget - spent)} left`}
                </span>
                <button onClick={() => { setBudgetIn(String(cat.budget)); setEditing(true); }} style={{ background: 'none', border: 'none', color: 'var(--mm-ink-4)', cursor: 'pointer', padding: 2 }}>
                  <IconEdit size={13} />
                </button>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <div style={{ flex: 1, height: 4, background: 'var(--mm-surface-3)', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, background: over ? 'var(--mm-neg)' : cat.color, borderRadius: 999 }} />
            </div>
            <span className="mm-tnum" style={{ fontSize: 10.5, color: 'var(--mm-ink-3)', width: 60, textAlign: 'right' }}>
              {fmtK(spent)} / {fmtK(cat.budget)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
