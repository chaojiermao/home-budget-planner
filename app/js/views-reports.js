// HomeLedger bills & reports: the month's bills with paid/upcoming status you can
// change, and a this-month vs last-month comparison by category.
import {
  state, MONTH, CATEGORIES, CATEGORY_COLORS, money, shortDate,
  spentByCategory, saveState,
} from './data.js';
import { barHTML } from './charts.js';

export function render(mount) {
  const byCat = spentByCategory();
  const unpaid = state.bills.filter((bill) => !bill.paid);
  const unpaidTotal = unpaid.reduce((sum, bill) => sum + bill.amount, 0);
  const paidTotal = state.bills.filter((bill) => bill.paid).reduce((sum, bill) => sum + bill.amount, 0);

  const today = '2026-11-28';
  const billRows = [...state.bills]
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .map((bill) => {
      const overdue = !bill.paid && bill.due < today;
      const status = bill.paid ? 'paid' : overdue ? 'overdue' : 'due';
      const statusLabel = bill.paid ? 'Paid' : overdue ? 'Overdue' : 'Upcoming';
      return `
    <div class="bill-row" data-bill="${bill.id}">
      <div class="bill-name">${escapeHtml(bill.name)}<small>${escapeHtml(bill.detail)}</small></div>
      <div class="due">${shortDate(bill.due)}</div>
      <div class="amt">${money(bill.amount)}</div>
      <div>${bill.paid
        ? ''
        : `<button type="button" class="btn ghost small" data-mark-paid>Mark paid</button> `}
        <span class="pill ${status}">${statusLabel}</span></div>
    </div>`;
    }).join('');

  const maxCat = Math.max(...CATEGORIES.map((cat) => Math.max(byCat[cat], state.lastMonth[cat] || 0)));
  const compareRows = CATEGORIES.map((cat) => {
    const now = byCat[cat];
    const last = state.lastMonth[cat] || 0;
    const delta = last > 0 ? ((now - last) / last) * 100 : 0;
    const deltaLabel = Math.abs(delta) < 0.5 ? '— same' : `${delta > 0 ? '+' : ''}${delta.toFixed(1)}%`;
    const deltaClass = Math.abs(delta) < 0.5 ? 'flat' : delta < 0 ? 'down' : 'up';
    return `
    <div class="compare-row">
      <span class="cat">${cat}</span>
      <span>${barHTML(now, maxCat, CATEGORY_COLORS[cat])}<span class="amt"> ${money(now)} <small>this month</small></span></span>
      <span class="amt last">${money(last)} <small>last month</small></span>
      <span class="delta ${deltaClass}">${deltaLabel}</span>
    </div>`;
  }).join('');

  const thisTotal = CATEGORIES.reduce((sum, cat) => sum + byCat[cat], 0);
  const lastTotal = CATEGORIES.reduce((sum, cat) => sum + (state.lastMonth[cat] || 0), 0);
  const totalDelta = ((thisTotal - lastTotal) / lastTotal) * 100;

  mount.innerHTML = `
  <div class="page-head">
    <h1>Bills &amp; Reports — ${MONTH}</h1>
    <p class="lede">What is due, what is already paid, and how this month stacks up against October — category by category.</p>
  </div>

  <section class="card" aria-label="Bills">
    <h2>Bills</h2>
    <p class="notice">${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} still to pay — <strong>${money(unpaidTotal)}</strong> due before the month ends. Paid so far: <strong>${money(paidTotal)}</strong>. Mark a bill paid and the counts update.</p>
    ${billRows}
  </section>

  <section class="card" style="margin-top:16px" aria-label="This month vs last month">
    <h2>This month vs last month</h2>
    <p>November spending: <strong>${money(thisTotal)}</strong> vs October's <strong>${money(lastTotal)}</strong> — ${totalDelta <= 0 ? 'down' : 'up'} <strong>${Math.abs(totalDelta).toFixed(1)}%</strong> overall. Groceries and health cost more this month; dining and entertainment cost less.</p>
    ${compareRows}
    <p class="hint" style="margin:12px 0 0">Green means spending fell against last month; red means it rose.</p>
  </section>`;

  mount.querySelectorAll('[data-mark-paid]').forEach((button) => {
    button.addEventListener('click', () => {
      const row = button.closest('[data-bill]');
      const bill = state.bills.find((item) => item.id === row.dataset.bill);
      if (!bill) return;
      bill.paid = true;
      saveState();
      render(mount);
    });
  });
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
