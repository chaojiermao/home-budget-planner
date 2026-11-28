// HomeLedger budget planner: per-category monthly limits with live progress.
// Editing a limit recalculates the totals and the remaining budget immediately.
import {
  state, MONTH, CATEGORIES, money, money0, totalIncome, totalBudgeted,
  spentByCategory, saveState,
} from './data.js';

export function render(mount) {
  const income = totalIncome();
  const byCat = spentByCategory();

  const rows = CATEGORIES.map((cat) => {
    const limit = state.budgets[cat];
    const used = byCat[cat];
    const left = limit - used;
    const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
    const over = used > limit;
    return `
    <div class="plan-row" data-category="${cat}">
      <div class="cat-name">${cat}<small>${over ? 'Over budget' : pct > 85 ? 'Nearly there' : 'On track'}</small></div>
      <div class="meter-cell"><span class="meter${over ? ' over' : pct > 85 ? ' warm' : ''}"><span style="width:${pct.toFixed(1)}%"></span></span><small>${money(used)} spent</small></div>
      <div><input type="number" min="0" step="5" value="${limit}" data-budget-input="${cat}" aria-label="Monthly budget for ${cat}"></div>
      <div class="left${over ? ' over' : ''}" data-left>${over ? '−' : ''}${money0(Math.abs(left))} left</div>
    </div>`;
  }).join('');

  mount.innerHTML = `
  <div class="page-head">
    <h1>Budget Planner — ${MONTH}</h1>
    <p class="lede">Set a monthly limit for each category. Spent so far comes from your transactions, and every total below updates the moment you change a number.</p>
  </div>

  <section class="card" aria-label="Monthly budget">
    <div class="plan-head"><span>Category</span><span>Used so far</span><span>Monthly limit</span><span>Left</span></div>
    ${rows}
    <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:baseline;margin-top:16px">
      <p style="margin:0"><strong id="budget-total"></strong></p>
      <p class="hint" style="margin:0" id="budget-note"></p>
      <button type="button" class="btn ghost small" id="reset-budgets" style="margin-left:auto">Reset to sample limits</button>
    </div>
  </section>

  <section class="card" style="margin-top:16px" aria-label="How the plan adds up">
    <h2>How the plan adds up</h2>
    <p>Income this month is <strong>${money(income)}</strong>. Budgeting every dollar on purpose is the goal — money with no job tends to get spent anyway.</p>
    <p id="plan-verdict" style="margin:0"></p>
  </section>`;

  const updateTotals = () => {
    const budgeted = totalBudgeted();
    const unbudgeted = income - budgeted;
    document.getElementById('budget-total').textContent =
      `Budgeted ${money(budgeted)} of ${money(income)} income`;
    document.getElementById('budget-note').textContent =
      unbudgeted >= 0 ? `${money(unbudgeted)} not yet assigned.` : `${money(-unbudgeted)} over income — trim a limit.`;
    const verdict = document.getElementById('plan-verdict');
    if (unbudgeted >= 0 && unbudgeted <= 400) {
      verdict.textContent = 'Tight and deliberate: nearly every dollar has a job, with a small cushion left over.';
    } else if (unbudgeted > 400) {
      verdict.textContent = `There is ${money(unbudgeted)} of income with no category yet. Consider raising Savings — the emergency fund is still ${money(12000 - 7450)} short of its goal.`;
    } else {
      verdict.textContent = 'The plan spends more than the household earns this month. Lower a limit or two until the total fits the income.';
    }
  };

  mount.querySelectorAll('[data-budget-input]').forEach((input) => {
    input.addEventListener('input', () => {
      const cat = input.dataset.budgetInput;
      const value = Math.max(0, Number(input.value) || 0);
      state.budgets[cat] = value;
      saveState();
      const used = spentByCategory()[cat];
      const left = value - used;
      const row = input.closest('.plan-row');
      const meter = row.querySelector('.meter > span');
      const pct = value > 0 ? Math.min(100, (used / value) * 100) : 0;
      meter.style.width = pct.toFixed(1) + '%';
      row.querySelector('.meter').className = `meter${used > value ? ' over' : pct > 85 ? ' warm' : ''}`;
      const leftCell = row.querySelector('[data-left]');
      leftCell.textContent = `${left < 0 ? '−' : ''}${money0(Math.abs(left))} left`;
      leftCell.classList.toggle('over', left < 0);
      row.querySelector('.cat-name small').textContent =
        used > value ? 'Over budget' : pct > 85 ? 'Nearly there' : 'On track';
      updateTotals();
    });
  });

  document.getElementById('reset-budgets').addEventListener('click', () => {
    const fresh = { 'Rent & Housing': 1850, Groceries: 700, Transport: 320, Utilities: 260, 'Dining Out': 300, Health: 200, Entertainment: 160, Personal: 180, Savings: 900 };
    Object.assign(state.budgets, fresh);
    saveState();
    render(mount);
  });

  updateTotals();
}
