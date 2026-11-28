// HomeLedger data: the sample household month, the state store, and derived totals.
// One household, one month (November 2026), real-looking USD figures. Edits made in
// the browser are kept in this tab's own JS state and saved to localStorage; the
// sample below is always the starting point, and Reset restores it.

export const MONTH = 'November 2026';
export const HOUSEHOLD = 'The Alvarez household';
export const STORAGE_KEY = 'homeledger-v1';

export const CATEGORY_COLORS = {
  'Rent & Housing': '#0e3d28',
  Groceries: '#17603f',
  Transport: '#2f7d5b',
  Utilities: '#7fb069',
  'Dining Out': '#d97706',
  Health: '#0e7490',
  Entertainment: '#7c3aed',
  Personal: '#be185d',
  Savings: '#4d7c0f',
};

export const CATEGORIES = Object.keys(CATEGORY_COLORS);

// Sample income for the month (two salaries).
export function sampleIncome() {
  return [
    { id: 'inc-1', date: '2026-11-01', description: 'Salary — Maya (nursing)', category: 'Income', amount: 4200 },
    { id: 'inc-2', date: '2026-11-15', description: 'Salary — Jordan (teacher)', category: 'Income', amount: 2650 },
  ];
}

// Sample expense transactions. Category totals are the sums of these rows.
export function sampleTransactions() {
  return [
    { id: 't01', date: '2026-11-01', description: 'November rent', category: 'Rent & Housing', amount: 1850.0 },
    { id: 't02', date: '2026-11-01', description: 'Transfer to emergency fund', category: 'Savings', amount: 500.0 },
    { id: 't03', date: '2026-11-01', description: 'Transfer to holiday fund', category: 'Savings', amount: 250.0 },
    { id: 't04', date: '2026-11-01', description: 'Transfer to laptop fund', category: 'Savings', amount: 150.0 },
    { id: 't05', date: '2026-11-01', description: 'StreamPlay subscription', category: 'Entertainment', amount: 15.99 },
    { id: 't06', date: '2026-11-02', description: 'Whole Foods Market', category: 'Groceries', amount: 142.35 },
    { id: 't07', date: '2026-11-03', description: 'Metro monthly pass', category: 'Transport', amount: 98.0 },
    { id: 't08', date: '2026-11-04', description: 'City Power — electricity', category: 'Utilities', amount: 86.4 },
    { id: 't09', date: '2026-11-05', description: 'CVS Pharmacy', category: 'Health', amount: 45.0 },
    { id: 't10', date: '2026-11-06', description: 'City Water bill', category: 'Utilities', amount: 64.15 },
    { id: 't11', date: '2026-11-07', description: "Luigi's Trattoria", category: 'Dining Out', amount: 54.2 },
    { id: 't12', date: '2026-11-08', description: "Trader Joe's", category: 'Groceries', amount: 96.8 },
    { id: 't13', date: '2026-11-09', description: 'Shell — fuel', category: 'Transport', amount: 45.2 },
    { id: 't14', date: '2026-11-10', description: 'BrightNet internet', category: 'Utilities', amount: 81.0 },
    { id: 't15', date: '2026-11-11', description: 'Drugstore essentials', category: 'Personal', amount: 42.15 },
    { id: 't16', date: '2026-11-12', description: 'Corner Café — lunch', category: 'Dining Out', amount: 38.5 },
    { id: 't17', date: '2026-11-13', description: 'Dentist copay', category: 'Health', amount: 89.2 },
    { id: 't18', date: '2026-11-14', description: 'Whole Foods Market', category: 'Groceries', amount: 128.45 },
    { id: 't19', date: '2026-11-15', description: 'Sushi House', category: 'Dining Out', amount: 72.8 },
    { id: 't20', date: '2026-11-16', description: 'Movie night — Regal', category: 'Entertainment', amount: 48.0 },
    { id: 't21', date: '2026-11-17', description: 'Gym membership', category: 'Health', amount: 30.0 },
    { id: 't22', date: '2026-11-18', description: 'Shell — fuel', category: 'Transport', amount: 62.4 },
    { id: 't23', date: '2026-11-19', description: 'Haircut — Studio Nine', category: 'Personal', amount: 54.25 },
    { id: 't24', date: '2026-11-20', description: 'Pizza night — delivery', category: 'Dining Out', amount: 46.25 },
    { id: 't25', date: '2026-11-21', description: 'Farmers market', category: 'Groceries', amount: 87.6 },
    { id: 't26', date: '2026-11-22', description: 'Rideshare — airport run', category: 'Transport', amount: 38.5 },
    { id: 't27', date: '2026-11-23', description: 'Concert tickets — The Hollows', category: 'Entertainment', amount: 62.32 },
    { id: 't28', date: '2026-11-24', description: 'Board game café', category: 'Entertainment', amount: 15.99 },
    { id: 't29', date: '2026-11-25', description: 'Downtown parking', category: 'Transport', amount: 40.0 },
    { id: 't30', date: '2026-11-26', description: 'Costco — pantry stock-up', category: 'Groceries', amount: 157.2 },
    { id: 't31', date: '2026-11-27', description: 'Thanksgiving takeout', category: 'Dining Out', amount: 57.0 },
  ];
}

// Monthly budget limits per category (what the planner edits).
export function sampleBudgets() {
  return {
    'Rent & Housing': 1850,
    Groceries: 700,
    Transport: 320,
    Utilities: 260,
    'Dining Out': 300,
    Health: 200,
    Entertainment: 160,
    Personal: 180,
    Savings: 900,
  };
}

// October 2026 totals, for the month-over-month report.
export function sampleLastMonth() {
  return {
    'Rent & Housing': 1850.0,
    Groceries: 588.1,
    Transport: 301.45,
    Utilities: 219.8,
    'Dining Out': 312.4,
    Health: 98.5,
    Entertainment: 176.9,
    Personal: 121.75,
    Savings: 900.0,
  };
}

export function sampleGoals() {
  return [
    { id: 'g1', name: 'Emergency fund', target: 12000, saved: 7450, monthly: 500, note: 'Six months of essentials, for the unexpected.' },
    { id: 'g2', name: 'Family holiday', target: 3200, saved: 1850, monthly: 250, note: 'A week by the coast next spring.' },
    { id: 'g3', name: 'New laptop', target: 1400, saved: 620, monthly: 150, note: 'Replacing the 2019 machine before it gives up.' },
  ];
}

export function sampleBills() {
  return [
    { id: 'b01', name: 'Rent', detail: 'Landlord — bank transfer', due: '2026-11-01', amount: 1850.0, paid: true },
    { id: 'b02', name: 'Metro pass', detail: 'Transit authority', due: '2026-11-03', amount: 98.0, paid: true },
    { id: 'b03', name: 'Electricity', detail: 'City Power', due: '2026-11-05', amount: 86.4, paid: true },
    { id: 'b04', name: 'Water', detail: 'City Water', due: '2026-11-08', amount: 64.15, paid: true },
    { id: 'b05', name: 'Internet', detail: 'BrightNet', due: '2026-11-10', amount: 81.0, paid: true },
    { id: 'b06', name: 'Streaming', detail: 'StreamPlay', due: '2026-11-15', amount: 15.99, paid: true },
    { id: 'b07', name: 'Gym', detail: 'Northside Fitness', due: '2026-11-17', amount: 30.0, paid: true },
    { id: 'b08', name: 'Credit card', detail: 'Meridian Visa — statement balance', due: '2026-11-28', amount: 412.6, paid: false },
    { id: 'b09', name: 'Home insurance', detail: 'Harbor Mutual', due: '2026-11-30', amount: 96.0, paid: false },
    { id: 'b10', name: 'Phone', detail: 'North Mobile — two lines', due: '2026-12-02', amount: 72.0, paid: false },
  ];
}

export function freshState() {
  return {
    income: sampleIncome(),
    transactions: sampleTransactions(),
    budgets: sampleBudgets(),
    lastMonth: sampleLastMonth(),
    goals: sampleGoals(),
    bills: sampleBills(),
  };
}

// The single shared state object. Every view reads and writes this.
export const state = freshState();

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.transactions)) return;
    Object.assign(state, saved);
  } catch {
    // A bad saved copy never blocks the sample data.
  }
}

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the in-memory state still works.
  }
}

export function resetState() {
  const fresh = freshState();
  Object.keys(state).forEach((key) => delete state[key]);
  Object.assign(state, fresh);
  saveState();
}

// ---- Derived figures (single source of truth for every view) ----

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}

export function totalIncome() {
  return state.income.reduce((sum, row) => sum + row.amount, 0);
}

export function spentByCategory() {
  const spent = {};
  CATEGORIES.forEach((cat) => { spent[cat] = 0; });
  state.transactions.forEach((row) => {
    if (spent[row.category] !== undefined) spent[row.category] += row.amount;
  });
  return spent;
}

export function totalSpent() {
  return state.transactions.reduce((sum, row) => sum + row.amount, 0);
}

export function totalSaved() {
  return spentByCategory().Savings || 0;
}

export function totalBudgeted() {
  return Object.values(state.budgets).reduce((sum, value) => sum + value, 0);
}

export function savingsRate() {
  const income = totalIncome();
  return income ? (totalSaved() / income) * 100 : 0;
}

export function recentTransactions(count) {
  return [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, count);
}

export function nextId(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
}

export function shortDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[month - 1]} ${day}, ${year}`;
}

// Projected completion date for a goal at its current monthly contribution.
export function goalProjection(goal) {
  const remaining = Math.max(0, goal.target - goal.saved);
  if (remaining <= 0) return { months: 0, label: 'Reached — well done!' };
  if (!goal.monthly || goal.monthly <= 0) return { months: Infinity, label: 'Set a monthly contribution to see a date.' };
  const months = Math.ceil(remaining / goal.monthly);
  const date = new Date(2026, 10 + months, 1);
  const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  return { months, label };
}
