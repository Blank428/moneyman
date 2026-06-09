// MoneyMan — realistic seed data for a BC gig worker (security + medical + event)
// All values in CAD.

export const SEED_SHIFTS = [
  // Upcoming (booked)
  { type: 'security', employer: 'Pacific Coliseum',  role: 'Crowd control',  date: '2026-04-26', start: '17:00', end: '23:30', hours: 6.5, rate: 28, status: 'booked', net: null },
  { type: 'medical',  employer: 'Island Health',     role: 'Float EMR',      date: '2026-04-28', start: '07:00', end: '15:00', hours: 8,   rate: 34, status: 'booked', net: null },
  { type: 'event',    employer: 'Save-On-Foods Mem', role: 'Event standby',  date: '2026-04-30', start: '18:00', end: '23:00', hours: 5,   rate: 26, status: 'booked', net: null },
  { type: 'security', employer: 'Sugar Nightclub',   role: 'Door',           date: '2026-05-02', start: '21:00', end: '03:00', hours: 6,   rate: 30, status: 'booked', net: null },
  // Past (paid)
  { type: 'medical',  employer: 'Island Health',     role: 'Float EMR',      date: '2026-04-21', start: '07:00', end: '19:00', hours: 12,  rate: 34, status: 'paid',   net: 326.40 },
  { type: 'event',    employer: 'Royal Theatre',     role: 'Crowd mgmt',     date: '2026-04-19', start: '16:00', end: '23:00', hours: 7,   rate: 24, status: 'paid',   net: 134.40 },
  { type: 'security', employer: 'Pacific Coliseum',  role: 'Gate',           date: '2026-04-18', start: '18:00', end: '23:30', hours: 5.5, rate: 28, status: 'paid',   net: 123.20 },
  { type: 'medical',  employer: 'Cedars Recovery',   role: 'Overnight',      date: '2026-04-16', start: '23:00', end: '07:00', hours: 8,   rate: 36, status: 'paid',   net: 230.40 },
  { type: 'event',    employer: 'McPherson Playhouse',role: 'Crowd',         date: '2026-04-14', start: '19:00', end: '22:30', hours: 3.5, rate: 24, status: 'paid',   net: 67.20  },
  { type: 'security', employer: 'Sugar Nightclub',   role: 'Door',           date: '2026-04-12', start: '21:00', end: '03:00', hours: 6,   rate: 30, status: 'paid',   net: 144.00 },
  { type: 'medical',  employer: 'Island Health',     role: 'Day shift',      date: '2026-04-10', start: '09:00', end: '17:00', hours: 8,   rate: 34, status: 'paid',   net: 217.60 },
  { type: 'event',    employer: 'Save-On-Foods Mem', role: 'Gate',           date: '2026-04-08', start: '15:00', end: '22:00', hours: 7,   rate: 26, status: 'paid',   net: 145.60 },
];

export const SEED_TRANSACTIONS = [
  { date: '2026-04-23', merchant: 'Market on Yates',    category: 'groceries', amount: -47.82, method: 'Debit' },
  { date: '2026-04-23', merchant: 'Discovery Coffee',   category: 'coffee',    amount: -6.45,  method: 'Debit' },
  { date: '2026-04-22', merchant: 'Petro-Canada',       category: 'transport', amount: -58.10, method: 'Credit' },
  { date: '2026-04-22', merchant: 'Netflix',            category: 'subs',      amount: -18.99, method: 'Credit' },
  { date: '2026-04-21', merchant: 'Vega Personnel',     category: 'income',    amount: 326.40, method: 'Direct deposit', payroll_for: 'Island Health' },
  { date: '2026-04-20', merchant: "Bard & Banker",      category: 'fun',       amount: -42.00, method: 'Credit' },
  { date: '2026-04-20', merchant: 'Thrifty Foods',      category: 'groceries', amount: -89.15, method: 'Debit' },
  { date: '2026-04-19', merchant: 'Vega Personnel',     category: 'income',    amount: 134.40, method: 'Direct deposit', payroll_for: 'Royal Theatre' },
  { date: '2026-04-19', merchant: 'BC Transit',         category: 'transport', amount: -14.50, method: 'Credit' },
  { date: '2026-04-19', merchant: 'Murchies Tea',       category: 'coffee',    amount: -8.20,  method: 'Debit' },
  { date: '2026-04-18', merchant: 'Vega Personnel',     category: 'income',    amount: 123.20, method: 'Direct deposit', payroll_for: 'Pacific Coliseum' },
  { date: '2026-04-18', merchant: 'Landlord',           category: 'rent',      amount: -1400,  method: 'Transfer' },
  { date: '2026-04-18', merchant: 'BC Hydro',           category: 'rent',      amount: -98.40, method: 'Auto-pay' },
  { date: '2026-04-17', merchant: 'BC Transit',         category: 'transport', amount: -50.00, method: 'Credit' },
  { date: '2026-04-17', merchant: 'Noodle Box',         category: 'coffee',    amount: -31.80, method: 'Credit' },
  { date: '2026-04-17', merchant: 'Spotify',            category: 'subs',      amount: -12.99, method: 'Credit' },
  { date: '2026-04-16', merchant: 'Vega Personnel',     category: 'income',    amount: 230.40, method: 'Direct deposit', payroll_for: 'Cedars Recovery' },
  { date: '2026-04-16', merchant: 'Thrifty Foods',      category: 'groceries', amount: -62.40, method: 'Debit' },
  { date: '2026-04-15', merchant: 'iCloud+',            category: 'subs',      amount: -14.99, method: 'Credit' },
  { date: '2026-04-15', merchant: 'Pizzeria Prima Strada', category: 'coffee', amount: -28.50, method: 'Debit' },
  { date: '2026-04-14', merchant: 'Vega Personnel',     category: 'income',    amount: 67.20,  method: 'Direct deposit', payroll_for: 'McPherson Playhouse' },
  { date: '2026-04-13', merchant: 'Market on Yates',    category: 'groceries', amount: -54.30, method: 'Debit' },
  { date: '2026-04-12', merchant: 'Vega Personnel',     category: 'income',    amount: 144.00, method: 'Direct deposit', payroll_for: 'Sugar Nightclub' },
  { date: '2026-04-11', merchant: 'Serious Coffee',     category: 'coffee',    amount: -9.50,  method: 'Debit' },
  { date: '2026-04-10', merchant: 'Vega Personnel',     category: 'income',    amount: 217.60, method: 'Direct deposit', payroll_for: 'Island Health' },
];

export const SEED_GOALS = [
  { name: 'Emergency fund', target: 5000, current: 2340, per_shift_pct: 10, color: '#6BE087', deadline: '2026-10-01', icon: 'IconShield' },
  { name: 'New laptop',     target: 2400, current: 880,  per_shift_pct: 5,  color: '#D4FF3A', deadline: '2026-08-15', icon: 'IconBolt'   },
  { name: 'Lisbon trip',    target: 3500, current: 1150, per_shift_pct: 7,  color: '#FF9B6B', deadline: '2026-12-01', icon: 'IconSpark'  },
];

export const SEED_SETTINGS = [
  { key: 'balance',       value: 3847.22 },
  { key: 'taxRate',       value: 0.20    },  // 20% effective rate
  { key: 'home_hero',     value: 'safe'  },
  { key: 'accent_color',  value: '#D4FF3A' },
  { key: 'budget_philosophy', value: 'envelopes' },
  { key: 'bank_connected', value: false  },
  { key: 'bank_name',     value: 'BMO'   },
];
