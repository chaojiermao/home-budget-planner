// HomeLedger savings goals: progress rings, a monthly-contribution calculator
// that moves the projected finish date live, and a way to log a deposit.
import {
  state, money, money0, goalProjection, saveState,
} from './data.js';
import { ringSVG } from './charts.js';

const RING_COLORS = ['#17603f', '#d97706', '#0e7490'];

export function render(mount) {
  const cards = state.goals.map((goal, index) => {
    const pct = Math.min(100, (goal.saved / goal.target) * 100);
    const projection = goalProjection(goal);
    const remaining = Math.max(0, goal.target - goal.saved);
    return `
    <article class="card goal-card" data-goal="${goal.id}">
      <h2>${escapeHtml(goal.name)}</h2>
      <p class="hint">${escapeHtml(goal.note)}</p>
      <div class="ring-wrap">
        ${ringSVG(goal.saved / goal.target, RING_COLORS[index % RING_COLORS.length])}
        <div class="ring-num">${pct.toFixed(0)}%<small>of ${money0(goal.target)} goal</small></div>
      </div>
      <p class="goal-fig"><b>${money(goal.saved)}</b> saved · <b>${money(remaining)}</b> to go</p>
      <div class="field">
        <label for="monthly-${goal.id}">Monthly contribution ($)</label>
        <input type="number" id="monthly-${goal.id}" min="0" step="10" value="${goal.monthly}" data-monthly="${goal.id}">
      </div>
      <p class="projection" data-projection>At <b>${money0(goal.monthly)} / month</b> you finish in <b>${projection.label}</b>.</p>
      <form class="inline-form" data-deposit-form="${goal.id}">
        <div class="field"><label for="deposit-${goal.id}">Log a deposit ($)</label>
        <input type="number" id="deposit-${goal.id}" min="1" step="1" placeholder="e.g. 100" required></div>
        <button type="submit" class="btn small">Add to goal</button>
      </form>
    </article>`;
  }).join('');

  const totalSaved = state.goals.reduce((sum, goal) => sum + goal.saved, 0);
  const totalTarget = state.goals.reduce((sum, goal) => sum + goal.target, 0);

  mount.innerHTML = `
  <div class="page-head">
    <h1>Savings Goals</h1>
    <p class="lede">Three things the household is saving for. Change a monthly contribution and watch the finish date move — or log a deposit when extra money turns up.</p>
  </div>
  <p class="notice">Altogether <strong>${money(totalSaved)}</strong> saved toward <strong>${money(totalTarget)}</strong> of goals — <strong>${((totalSaved / totalTarget) * 100).toFixed(0)}%</strong> of the way there.</p>
  <div class="goal-grid">${cards}</div>
  <section class="card" style="margin-top:16px" aria-label="How the calculator works">
    <h2>How the finish date is worked out</h2>
    <p style="margin:0">Take what is left to save, divide by the monthly contribution, and count that many months forward from November 2026. The emergency fund is the priority: at ${money0(state.goals[0].monthly)} a month it is done in about ${goalProjection(state.goals[0]).months} months. Raise any contribution above and the date pulls closer at once.</p>
  </section>`;

  mount.querySelectorAll('[data-monthly]').forEach((input) => {
    input.addEventListener('input', () => {
      const goal = state.goals.find((item) => item.id === input.dataset.monthly);
      if (!goal) return;
      goal.monthly = Math.max(0, Number(input.value) || 0);
      saveState();
      const projection = goalProjection(goal);
      const card = input.closest('[data-goal]');
      card.querySelector('[data-projection]').innerHTML =
        `At <b>${money0(goal.monthly)} / month</b> you finish in <b>${projection.label}</b>.`;
    });
  });

  mount.querySelectorAll('[data-deposit-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const goal = state.goals.find((item) => item.id === form.dataset.depositForm);
      const input = form.querySelector('input');
      const amount = Number(input.value);
      if (!goal || !(amount > 0)) return;
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      saveState();
      render(mount);
    });
  });
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
