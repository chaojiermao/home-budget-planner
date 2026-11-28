// HomeLedger dashboard: the month at a glance — overview cards, spending donut,
// budget snapshot, recent transactions and upcoming bills.
import {
  state, MONTH, HOUSEHOLD, CATEGORIES, CATEGORY_COLORS, money, money0,
  totalIncome, totalSpent, totalSaved, totalBudgeted, savingsRate,
  spentByCategory, recentTransactions, shortDate,
} from './data.js';
import { donutSVG } from './charts.js';

export function render(mount) {
  const income = totalIncome();
  const spent = totalSpent();
  const saved = totalSaved();
  const remaining = income - spent;
  const rate = savingsRate();
  const byCat = spentByCategory();
  const budgeted = totalBudgeted();

  const segments = CATEGORIES.filter((cat) => byCat[cat] > 0 && cat !== 'Savings').map((cat) => ({
    label: cat, value: byCat[cat], color: CATEGORY_COLORS[cat],
  }));
  const spendingExSavings = spent - saved;

  const recent = recentTransactions(5).map((row) => `
    <tr>
      <td>${shortDate(row.date)}</td>
      <td>${escapeHtml(row.description)}</td>
      <td><span class="cat-pill" style="background:${CATEGORY_COLORS[row.category]}22;color:${CATEGORY_COLORS[row.category]}">${row.category}</span></td>
      <td class="num"><span class="neg">−${money(row.amount)}</span></td>
    </tr>`).join('');

  const budgetRows = CATEGORIES.map((cat) => {
    const limit = state.budgets[cat];
    const used = byCat[cat];
    const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
    const over = used > limit;
    return `
    <div class="bar-row">
      <span class="cat">${cat}</span>
      <span class="meter${over ? ' over' : pct > 85 ? ' warm' : ''}"><span style="width:${pct.toFixed(1)}%"></span></span>
      <span class="amt">${money0(used)} <small>/ ${money0(limit)}</small></span>
    </div>`;
  }).join('');

  const upcoming = state.bills.filter((bill) => !bill.paid).slice(0, 3).map((bill) => `
    <tr>
      <td>${escapeHtml(bill.name)}</td>
      <td>${shortDate(bill.due)}</td>
      <td class="num">${money(bill.amount)}</td>
    </tr>`).join('');

  const goalLines = state.goals.map((goal) => {
    const pct = Math.min(100, (goal.saved / goal.target) * 100);
    return `
    <div class="bar-row">
      <span class="cat">${escapeHtml(goal.name)}</span>
      <span class="meter"><span style="width:${pct.toFixed(1)}%"></span></span>
      <span class="amt">${pct.toFixed(0)}%</span>
    </div>`;
  }).join('');

  mount.innerHTML = `
  <div class="page-head">
    <h1>Good to see you, ${HOUSEHOLD}</h1>
    <p class="lede">Your ${MONTH} budget at a glance — what came in, what went out, and what is left to work with.</p>
  </div>

  <section class="stats" aria-label="Monthly overview">
    <div class="stat good"><div class="label">Income</div><div class="value">${money(income)}</div><div class="sub">2 paycheques this month</div></div>
    <div class="stat"><div class="label">Spent</div><div class="value">${money(spent)}</div><div class="sub">incl. ${money(saved)} moved to savings</div></div>
    <div class="stat"><div class="label">Remaining</div><div class="value">${money(remaining)}</div><div class="sub">${money(budgeted)} budgeted in total</div></div>
    <div class="stat good"><div class="label">Savings rate</div><div class="value">${rate.toFixed(1)}%</div><div class="sub">of income set aside</div></div>
  </section>

  <div class="grid two">
    <section class="card" aria-label="Spending by category">
      <h2>Where the money went</h2>
      <div class="donut-wrap">
        ${donutSVG(segments)}
        <div>
          <div class="donut-center">${money(spendingExSavings)}<small>spent, before savings</small></div>
          <p class="hint" style="margin:8px 0 0">Rent is the biggest slice, as usual — groceries come second.</p>
        </div>
      </div>
      <ul class="legend">
        ${segments.map((seg) => `
        <li><span class="swatch" style="background:${seg.color}"></span>${seg.label}
          <span class="amt">${money(seg.value)}</span>
          <span class="pct">${((seg.value / spendingExSavings) * 100).toFixed(1)}%</span></li>`).join('')}
      </ul>
    </section>

    <section class="card" aria-label="Budget snapshot">
      <h2>Budget snapshot</h2>
      ${budgetRows}
      <p class="hint" style="margin:12px 0 0"><a href="#/planner">Open the Budget Planner</a> to adjust any limit — totals update as you type.</p>
    </section>
  </div>

  <div class="grid two" style="margin-top:16px">
    <section class="card" aria-label="Recent transactions">
      <h2>Recent transactions</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
        <tbody>${recent}</tbody>
      </table></div>
      <p class="hint" style="margin:12px 0 0"><a href="#/tracker">See all ${state.transactions.length} transactions</a> — add, edit or delete any of them.</p>
    </section>

    <div class="grid" style="grid-template-columns:1fr;align-content:start">
      <section class="card tight" aria-label="Upcoming bills">
        <h2>Coming up</h2>
        <div class="table-wrap"><table>
          <thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th></tr></thead>
          <tbody>${upcoming}</tbody>
        </table></div>
        <p class="hint" style="margin:10px 0 0"><a href="#/bills">All bills &amp; reports</a></p>
      </section>
      <section class="card tight" aria-label="Savings goals">
        <h2>Savings goals</h2>
        ${goalLines}
        <p class="hint" style="margin:10px 0 0"><a href="#/goals">Open Savings Goals</a> to change a monthly contribution.</p>
      </section>
    </div>
  </div>`;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
