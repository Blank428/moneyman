// MoneyMan — all derived/computed values from raw data

export function calcDerived(shifts = [], transactions = [], goals = [], settings = {}) {
  const taxRate     = settings.taxRate       ?? 0.20;
  const bmoBalance  = settings.balance       ?? 0;
  const cashBalance = settings.cash_balance  ?? 0;
  const balance     = bmoBalance + cashBalance;   // combined — used for all metrics
  const goalsPct    = settings.goals_pct    ?? 10;
  const billsDueDay = settings.bills_due_day ?? 1;
  const categories  = settings.categories   ?? DEFAULT_CATEGORIES;

  // ── Shifts ────────────────────────────────────────────────
  const booked = shifts.filter(s => s.status === 'booked');
  const paid   = shifts.filter(s => s.status === 'paid');

  const upcomingGross = booked.reduce((s, x) => s + x.hours * x.rate, 0);
  const upcomingNet   = upcomingGross * (1 - taxRate);

  // 12-week average weekly income from paid shifts
  const now = new Date();
  const twelveWeeksAgo = new Date(now);
  twelveWeeksAgo.setDate(now.getDate() - 84);
  const recentPaid      = paid.filter(s => new Date(s.date + 'T12:00:00') > twelveWeeksAgo);
  const recentPaidTotal = recentPaid.reduce((s, x) => s + shiftNet(x, taxRate), 0);
  // Divide by actual weeks spanned (oldest shift to now), capped at 12
  const oldestDate = recentPaid.length
    ? new Date(recentPaid[recentPaid.length - 1].date + 'T12:00:00')
    : null;
  const weeksSpanned = oldestDate
    ? Math.max(1, (now - oldestDate) / (7 * 24 * 3600 * 1000))
    : 12;
  const avgWeeklyIncome12w = recentPaid.length ? recentPaidTotal / Math.min(weeksSpanned, 12) : 0;

  // ── Transactions (last 30 days) ───────────────────────────
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);
  const cutoff30 = thirtyDaysAgo.toISOString().slice(0, 10);

  const spendTxns  = transactions.filter(t => t.amount < 0 && t.date >= cutoff30);
  const monthSpend = spendTxns.reduce((s, t) => s + Math.abs(t.amount), 0);
  const avgWeeklySpend = monthSpend / 4.33;

  const incomeTxns  = transactions.filter(t => t.amount > 0 && t.date >= cutoff30);
  const monthIncome = incomeTxns.reduce((s, t) => s + t.amount, 0);

  // ── Bills reserved — scales with billing cycle ────────────
  // Right after paying bills: reserves very little (just paid).
  // As due date approaches: reserves progressively more.
  // Day before due: reserves almost the full monthly amount.
  const monthlyFixed = Object.values(categories)
    .filter(c => c.kind === 'fixed')
    .reduce((s, c) => s + c.budget, 0);

  const today        = now.getDate();
  const daysInMonth  = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  let daysUntilDue;
  if (today < billsDueDay) {
    daysUntilDue = billsDueDay - today;
  } else if (today === billsDueDay) {
    daysUntilDue = daysInMonth; // just paid today — full cycle ahead
  } else {
    daysUntilDue = daysInMonth - today + billsDueDay;
  }
  const cycleFraction  = Math.max(0, 1 - daysUntilDue / daysInMonth);
  const billsReserved  = Math.round(monthlyFixed * cycleFraction);

  // ── 3-way split from actual balance (not projected income) ─
  // This answers "how is my real money right now allocated?"
  const freeBalance    = Math.max(0, balance - billsReserved);
  const goalsEarmarked = Math.round(freeBalance * goalsPct / 100);
  const safeTotal      = Math.max(0, freeBalance - goalsEarmarked);
  const safeToSpendWeek = Math.round(safeTotal / 4);
  const safeToSpendDay  = Math.round(safeTotal / 28);

  // ── Runway ────────────────────────────────────────────────
  const runwayWeeks = avgWeeklySpend > 0
    ? Math.round(((balance - billsReserved) / avgWeeklySpend) * 10) / 10
    : 0;

  // ── Flow — 3-way split of current balance ─────────────────
  const flow = {
    balance:  Math.round(balance),
    bmo:      Math.round(bmoBalance),
    cash:     Math.round(cashBalance),
    safe:     safeTotal,
    bills:    Math.round(billsReserved),
    goals:    goalsEarmarked,
    goalsPct: goalsPct,
  };

  // ── Spend heatmap (last 35 days) ──────────────────────────
  const spendByDay = buildSpendByDay(transactions, 35);

  // ── Category spent (last 30 days) ─────────────────────────
  const catSpent = {};
  spendTxns.forEach(t => {
    catSpent[t.category] = (catSpent[t.category] || 0) + Math.abs(t.amount);
  });

  return {
    balance,
    bmo_balance:           bmoBalance,
    cash_balance:          cashBalance,
    safe_to_spend_week:    safeToSpendWeek,
    safe_to_spend_day:     safeToSpendDay,
    safe_total:            safeTotal,
    bills_reserved:        billsReserved,
    monthly_fixed:         Math.round(monthlyFixed),
    days_until_due:        daysUntilDue,
    goals_earmarked:       goalsEarmarked,
    runway_weeks:          runwayWeeks,
    avg_weekly_income_12w: Math.round(avgWeeklyIncome12w),
    upcoming_gross:        Math.round(upcomingGross),
    upcoming_net:          Math.round(upcomingNet),
    month_income:          Math.round(monthIncome),
    month_spend:           Math.round(monthSpend),
    cat_spent:             catSpent,
    flow,
    spend_daily:           spendByDay,
  };
}

export function shiftNet(shift, taxRate = 0.20) {
  if (shift.net != null) return shift.net;
  return shift.hours * shift.rate * (1 - taxRate);
}

function buildSpendByDay(transactions, days) {
  const result = Array(days).fill(0);
  const now = new Date();
  transactions
    .filter(t => t.amount < 0)
    .forEach(t => {
      const d        = new Date(t.date + 'T12:00:00');
      const daysBack = Math.floor((now - d) / (86400 * 1000));
      const idx      = days - 1 - daysBack;
      if (idx >= 0 && idx < days) result[idx] += Math.abs(t.amount);
    });
  return result;
}

export const DEFAULT_CATEGORIES = {
  rent:      { label: 'Rent & Utilities', icon: 'IconRent',      color: '#9EA5FF', budget: 1400, kind: 'fixed' },
  groceries: { label: 'Groceries',        icon: 'IconGroceries', color: '#6BE087', budget: 400,  kind: 'flex'  },
  transport: { label: 'Transport',        icon: 'IconTransport', color: '#FFB648', budget: 150,  kind: 'flex'  },
  coffee:    { label: 'Eating out',       icon: 'IconCoffee',    color: '#FF9B6B', budget: 200,  kind: 'flex'  },
  subs:      { label: 'Subscriptions',    icon: 'IconSubs',      color: '#C79EFF', budget: 80,   kind: 'fixed' },
  fun:       { label: 'Going out',        icon: 'IconFun',       color: '#FF6B9E', budget: 150,  kind: 'flex'  },
};

export const EMPLOYER_TYPES = {
  security: { label: 'Security', color: '#7BA7FF', icon: 'IconShield'  },
  medical:  { label: 'Medical',  color: '#6BE087', icon: 'IconMedical' },
};
