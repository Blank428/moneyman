import { useState, useMemo } from 'react';
import { useStore } from '../data/store';
import { ScreenHeader, BigNumber, Eyebrow, SectionHead, TxRow, CategoryDot } from '../components/ui';
import { fmtK } from '../utils/fmt';
import { DEFAULT_CATEGORIES } from '../utils/calc';

const RANGES = { week: 7, month: 30, quarter: 90, year: 365 };

export default function SpendingScreen({ onNav }) {
  const { transactions, accounts, settings, deleteTransaction, hideTransaction } = useStore();
  const bankConnected = settings.bank_connected || false;
  const bankName      = settings.bank_name      || 'BMO';
  const categories    = settings.categories     ?? DEFAULT_CATEGORIES;
  const accentColor   = settings.accent_color   || '#D4FF3A';

  const [range,         setRange]         = useState('month');
  const [viewMode,      setViewMode]      = useState('spending');
  const [catFilter,     setCatFilter]     = useState(null);
  const [accountFilter, setAccountFilter] = useState('all');
  const [search,        setSearch]        = useState('');
  const [showSearch,    setShowSearch]    = useState(false);

  const cutoff = useMemo(() => {
    const d = new Date(); d.setDate(d.getDate() - RANGES[range]);
    return d.toISOString().slice(0, 10);
  }, [range]);

  const prevCutoff = useMemo(() => {
    const d = new Date(); d.setDate(d.getDate() - RANGES[range] * 2);
    return d.toISOString().slice(0, 10);
  }, [range]);

  const visible = useMemo(() => transactions.filter(t => !t.hidden), [transactions]);

  const accountFiltered = useMemo(() => {
    if (accountFilter === 'all')  return visible;
    if (accountFilter === 'cash') return visible.filter(t => t.account === 'cash');
    return visible.filter(t => t.account_id === accountFilter);
  }, [visible, accountFilter]);

  const inRange  = useMemo(() => accountFiltered.filter(t => t.date >= cutoff), [accountFiltered, cutoff]);
  const searched = useMemo(() => {
    if (!search.trim()) return inRange;
    const q = search.toLowerCase();
    return inRange.filter(t => (t.merchant || '').toLowerCase().includes(q));
  }, [inRange, search]);

  const spendTxns  = useMemo(() => searched.filter(t => t.amount < 0),  [searched]);
  const incomeTxns = useMemo(() => searched.filter(t => t.amount > 0),  [searched]);
  const totalSpend  = spendTxns.reduce((s, t) => s + Math.abs(t.amount), 0);
  const totalIncome = incomeTxns.reduce((s, t) => s + t.amount, 0);

  const catTotals = useMemo(() => {
    const out = {};
    spendTxns.forEach(t => { out[t.category] = (out[t.category] || 0) + Math.abs(t.amount); });
    return out;
  }, [spendTxns]);

  const prevSpend = useMemo(() =>
    accountFiltered.filter(t => t.amount < 0 && t.date >= prevCutoff && t.date < cutoff)
      .reduce((s, t) => s + Math.abs(t.amount), 0),
    [accountFiltered, prevCutoff, cutoff]
  );
  const spendDelta = prevSpend > 0 ? Math.round(((totalSpend - prevSpend) / prevSpend) * 100) : null;

  const displayTxns = viewMode === 'spending'
    ? (catFilter ? spendTxns.filter(t => t.category === catFilter) : spendTxns)
    : incomeTxns;

  const hasCashTxns = visible.some(t => t.account === 'cash');

  // Daily budget from flex categories — used by heatmap for color coding
  const dailyBudget = useMemo(() =>
    Object.values(categories).filter(c => c.kind === 'flex').reduce((s, c) => s + c.budget, 0) / 30,
    [categories]
  );

  return (
    <div className="mm-scroll mm-safe-top mm-fade-up" style={{ paddingBottom: 20 }}>
      <ScreenHeader
        title="Spending"
        subtitle={bankConnected ? `Synced · ${bankName}` : 'Manual mode'}
        right={
          <button onClick={() => { setShowSearch(s => !s); if (showSearch) setSearch(''); }}
            style={{ width: 36, height: 36, borderRadius: 999, background: showSearch ? 'var(--mm-acid)' : 'var(--mm-surface-2)', color: showSearch ? 'var(--mm-acid-ink)' : 'var(--mm-ink)', border: `1px solid ${showSearch ? 'transparent' : 'var(--mm-line)'}`, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}>
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </button>
        }
      />

      {showSearch && (
        <div style={{ padding: '0 20px 12px' }}>
          <input className="mm-input" placeholder="Search transactions…" value={search} onChange={e => setSearch(e.target.value)} autoFocus />
        </div>
      )}

      {/* Account filter */}
      {(accounts.length > 0 || hasCashTxns) && (
        <div style={{ padding: '0 20px 12px', display: 'flex', gap: 8, overflowX: 'auto' }}>
          <AccountChip label="All" value="all" active={accountFilter === 'all'} onSelect={setAccountFilter} />
          {accounts.map(a => (
            <AccountChip key={a.plaid_account_id} label={`${a.name} ••${a.mask}`} value={a.plaid_account_id} active={accountFilter === a.plaid_account_id} onSelect={setAccountFilter} />
          ))}
          {hasCashTxns && <AccountChip label="Cash" value="cash" active={accountFilter === 'cash'} onSelect={setAccountFilter} />}
        </div>
      )}

      {/* Spending / Income toggle */}
      <div style={{ padding: '0 20px 14px' }}>
        <div style={{ display: 'flex', padding: 3, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', borderRadius: 999, gap: 2 }}>
          {[['spending', 'Spending'], ['income', 'Income']].map(([v, l]) => (
            <button key={v} onClick={() => { setViewMode(v); setCatFilter(null); }}
              style={{ flex: 1, padding: '9px 0', borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)', background: viewMode === v ? (v === 'income' ? 'var(--mm-pos)' : 'var(--mm-acid)') : 'transparent', color: viewMode === v ? '#0A0A0A' : 'var(--mm-ink-3)', border: 'none', transition: 'all 0.15s' }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Total */}
      <div style={{ padding: '0 20px 10px' }}>
        <BigNumber value={viewMode === 'spending' ? -totalSpend : totalIncome} cents={false} size="md" />
        {viewMode === 'spending' && spendDelta !== null && (
          <div style={{ fontSize: 11.5, color: 'var(--mm-ink-3)', marginTop: 6 }}>
            This {range} · <span style={{ color: spendDelta > 0 ? 'var(--mm-neg)' : 'var(--mm-pos)' }}>{spendDelta > 0 ? '+' : ''}{spendDelta}%</span> vs prior period
          </div>
        )}
      </div>

      {/* Range selector */}
      <div style={{ padding: '0 20px 20px' }}>
        <div className="mm-seg">
          {Object.keys(RANGES).map(r => (
            <button key={r} className={'mm-seg-item' + (range === r ? ' active' : '')} onClick={() => setRange(r)}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Heatmap — spending view, range-aware */}
      {viewMode === 'spending' && (
        <div style={{ padding: '0 20px 24px' }}>
          <Eyebrow style={{ marginBottom: 10 }}>
            {range === 'week' ? 'This week, by day'
              : range === 'month' ? 'Last 35 days'
              : range === 'quarter' ? 'Last 13 weeks, compressed'
              : 'Last year, compressed'}
          </Eyebrow>
          <SpendHeatmap
            transactions={visible}
            dailyBudget={dailyBudget}
            accentColor={accentColor}
            range={range}
          />
        </div>
      )}

      {/* Category bars */}
      {viewMode === 'spending' && (
        <div style={{ padding: '0 20px 20px' }}>
          <Eyebrow style={{ marginBottom: 10 }}>By category</Eyebrow>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {Object.entries(categories).map(([key, c]) => {
              const spent  = catTotals[key] || 0;
              if (spent === 0) return null;
              const pct    = Math.min((spent / c.budget) * 100, 120);
              const over   = spent > c.budget;
              const active = catFilter === key;
              return (
                <div key={key} onClick={() => setCatFilter(active ? null : key)}
                  className="mm-pressable"
                  style={{ padding: '10px 12px', borderRadius: 'var(--mm-r-md)', background: active ? 'var(--mm-surface-2)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CategoryDot cat={key} size={30} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 600 }}>{c.label}</span>
                      <span className="mm-tnum" style={{ fontSize: 11, color: 'var(--mm-ink-3)' }}>
                        <span style={{ color: over ? 'var(--mm-neg)' : 'var(--mm-ink)' }}>{fmtK(spent)}</span> / {fmtK(c.budget)}
                      </span>
                    </div>
                    <div style={{ height: 4, background: 'var(--mm-surface-3)', borderRadius: 999, overflow: 'hidden', position: 'relative' }}>
                      <div style={{ position: 'absolute', inset: 0, width: `${Math.min(pct, 100)}%`, background: over ? 'var(--mm-neg)' : c.color, borderRadius: 999 }} />
                    </div>
                  </div>
                </div>
              );
            })}
            {totalSpend === 0 && (
              <div style={{ padding: '16px 0', textAlign: 'center', color: 'var(--mm-ink-4)', fontSize: 12 }}>
                No spending in this period
              </div>
            )}
          </div>
        </div>
      )}

      {/* Transaction list */}
      <div style={{ padding: '0 20px 40px' }}>
        <SectionHead
          title={viewMode === 'income' ? 'Deposits & income' : catFilter ? (categories[catFilter]?.label || catFilter) : 'Transactions'}
          count={displayTxns.length}
        />
        {displayTxns.length > 0 ? (
          <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-lg)', overflow: 'hidden' }}>
            {displayTxns.map((t, i) => (
              <TxRow key={t.id} tx={t} isLast={i === displayTxns.length - 1}
                onDelete={t.manual ? () => deleteTransaction(t.id) : undefined}
                onHide={!t.manual ? () => hideTransaction(t.id) : undefined}
              />
            ))}
          </div>
        ) : (
          <div style={{ padding: 30, textAlign: 'center', color: 'var(--mm-ink-3)', fontSize: 13 }}>
            No {viewMode === 'income' ? 'income' : 'spending'} in this {range}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Range-aware heatmap ───────────────────────────────────────
// Week:    7 cells (1 row), each = 1 day, labeled
// Month:   35 cells (5×7), each = 1 day
// Quarter: 35 cells (5×7), each ≈ 2.6 days
// Year:    35 cells (5×7), each ≈ 10.4 days
// Budget coloring scales proportionally to cell size

function buildHeatmapCells(transactions, range, now) {
  const spend    = transactions.filter(t => t.amount < 0);
  const DAY_NAMES = ['S','M','T','W','T','F','S'];

  if (range === 'week') {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now); d.setDate(now.getDate() - (6 - i));
      const ds = d.toISOString().slice(0, 10);
      const amount = spend.filter(t => t.date === ds).reduce((s, t) => s + Math.abs(t.amount), 0);
      return { amount, label: i === 6 ? '·' : DAY_NAMES[d.getDay()], isToday: i === 6 };
    });
  }

  const CELLS     = 35;
  const rangeDays = range === 'month' ? 35 : range === 'quarter' ? 91 : 365;
  const daysPerCell = rangeDays / CELLS;

  return Array.from({ length: CELLS }, (_, i) => {
    const endMs   = now.getTime() - i * daysPerCell * 86400000;
    const startMs = now.getTime() - (i + 1) * daysPerCell * 86400000;
    const endStr   = new Date(endMs).toISOString().slice(0, 10);
    const startStr = new Date(startMs).toISOString().slice(0, 10);
    const amount = spend.filter(t => t.date > startStr && t.date <= endStr).reduce((s, t) => s + Math.abs(t.amount), 0);
    return { amount, label: null, isToday: i === 0 };
  }).reverse();
}

const SpendHeatmap = ({ transactions, dailyBudget, accentColor, range }) => {
  const now       = new Date();
  const cells     = buildHeatmapCells(transactions, range, now);
  const isWeek    = range === 'week';

  // Scale budget threshold to match cell time window
  const CELLS      = isWeek ? 7 : 35;
  const rangeDays  = range === 'week' ? 1 : range === 'month' ? 35 : range === 'quarter' ? 91 : 365;
  const daysPerCell = isWeek ? 1 : rangeDays / CELLS;
  const cellBudget  = dailyBudget * daysPerCell;

  const maxAmount = Math.max(...cells.map(c => c.amount), cellBudget * 1.5, 1);
  const overCount = cells.filter(c => c.amount > cellBudget && cellBudget > 0).length;

  // Start date label
  const startD = new Date(now);
  startD.setDate(now.getDate() - (isWeek ? 6 : rangeDays - 1));
  const startLabel = startD.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });

  // Parse accent hex for rgba
  const hex = accentColor.replace('#', '');
  const ar  = parseInt(hex.slice(0, 2), 16);
  const ag  = parseInt(hex.slice(2, 4), 16);
  const ab  = parseInt(hex.slice(4, 6), 16);

  const getCellBg = (amount) => {
    if (amount === 0) return 'var(--mm-surface-2)';
    if (cellBudget > 0 && amount > cellBudget) {
      const intensity = Math.min((amount / cellBudget - 1) / 1.5, 1);
      return `rgba(255,107,92,${(0.25 + intensity * 0.65).toFixed(2)})`;
    }
    const intensity = amount / maxAmount;
    return `rgba(${ar},${ag},${ab},${(0.18 + intensity * 0.7).toFixed(2)})`;
  };

  return (
    <div>
      {/* Day labels for week view */}
      {isWeek && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 5 }}>
          {cells.map((c, i) => (
            <div key={i} style={{ textAlign: 'center', fontSize: 10, color: c.isToday ? 'var(--mm-acid)' : 'var(--mm-ink-4)', fontWeight: c.isToday ? 700 : 400 }}>
              {c.label}
            </div>
          ))}
        </div>
      )}

      {/* Cell grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
        {cells.map((c, i) => (
          <div
            key={i}
            className="mm-heat-cell"
            style={{
              background: getCellBg(c.amount),
              outline: c.isToday ? '2px solid rgba(255,255,255,0.28)' : 'none',
              outlineOffset: -1,
              aspectRatio: isWeek ? '1.4' : '1',
            }}
            title={c.amount > 0 ? `$${Math.round(c.amount)}` : 'No spending'}
          />
        ))}
      </div>

      {/* Footer: date range + legend */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10, color: 'var(--mm-ink-3)', marginTop: 8 }}>
        <span>{startLabel}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: `rgba(${ar},${ag},${ab},0.6)` }} />
            <span style={{ fontSize: 9.5, color: 'var(--mm-ink-4)' }}>
              under {fmtK(cellBudget)}{daysPerCell < 2 ? '/d' : ''}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: 'rgba(255,107,92,0.65)' }} />
            <span style={{ fontSize: 9.5, color: overCount > 0 ? 'var(--mm-neg)' : 'var(--mm-ink-4)' }}>
              {overCount > 0 ? `${overCount} over` : 'over budget'}
            </span>
          </div>
        </div>
        <span>Today</span>
      </div>

      {/* Scale note for compressed views */}
      {(range === 'quarter' || range === 'year') && (
        <div style={{ marginTop: 5, fontSize: 9.5, color: 'var(--mm-ink-4)', textAlign: 'center' }}>
          Each cell ≈ {Math.round(daysPerCell)} days
        </div>
      )}
    </div>
  );
};

const AccountChip = ({ label, value, active, onSelect }) => (
  <button onClick={() => onSelect(value)}
    style={{ padding: '6px 12px', borderRadius: 999, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer', fontFamily: 'var(--mm-sans)', background: active ? 'var(--mm-acid)' : 'var(--mm-surface-2)', color: active ? 'var(--mm-acid-ink)' : 'var(--mm-ink-2)', border: active ? 'none' : '1px solid var(--mm-line)', flexShrink: 0 }}>
    {label}
  </button>
);
