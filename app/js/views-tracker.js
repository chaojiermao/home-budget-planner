// HomeLedger expense tracker: the full transaction table with working add, edit
// and delete, a category filter, and a live month summary.
import {
  state, MONTH, CATEGORIES, CATEGORY_COLORS, money, totalSpent,
  spentByCategory, nextId, shortDate, saveState,
} from './data.js';

let filterCategory = 'All';
let editingId = null;

export function render(mount) {
  const byCat = spentByCategory();
  const total = totalSpent();

  const visible = state.transactions.filter((row) => filterCategory === 'All' || row.category === filterCategory);
  const visibleTotal = visible.reduce((sum, row) => sum + row.amount, 0);
  const sorted = [...visible].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const rows = sorted.map((row) => {
    if (editingId === row.id) {
      return `
      <tr data-id="${row.id}">
        <td><input type="date" value="${row.date}" data-edit-date aria-label="Date"></td>
        <td><input type="text" value="${escapeAttr(row.description)}" data-edit-desc aria-label="Description"></td>
        <td><select data-edit-cat aria-label="Category">${CATEGORIES.map((cat) => `<option${cat === row.category ? ' selected' : ''}>${cat}</option>`).join('')}</select></td>
        <td class="num"><input type="number" min="0" step="0.01" value="${row.amount.toFixed(2)}" data-edit-amount aria-label="Amount" style="text-align:right"></td>
        <td class="num"><button type="button" class="btn small" data-save-edit>Save</button>
        <button type="button" class="btn ghost small" data-cancel-edit>Cancel</button></td>
      </tr>`;
    }
    return `
    <tr data-id="${row.id}">
      <td>${shortDate(row.date)}</td>
      <td>${escapeHtml(row.description)}</td>
      <td><span class="cat-pill" style="background:${CATEGORY_COLORS[row.category]}22;color:${CATEGORY_COLORS[row.category]}">${row.category}</span></td>
      <td class="num"><span class="neg">−${money(row.amount)}</span></td>
      <td class="num"><button type="button" class="btn ghost small" data-edit>Edit</button>
      <button type="button" class="btn danger small" data-delete>Delete</button></td>
    </tr>`;
  }).join('');

  mount.innerHTML = `
  <div class="page-head">
    <h1>Expense Tracker — ${MONTH}</h1>
    <p class="lede">Every dollar out, in one list. Add a purchase, fix a mistake, or delete a duplicate — the totals and the dashboard update with it.</p>
  </div>

  <section class="card" aria-label="Add a transaction">
    <h2>Add a transaction</h2>
    <form id="add-form" class="form-row">
      <div class="field"><label for="add-date">Date</label><input type="date" id="add-date" value="2026-11-28" required></div>
      <div class="field wide"><label for="add-desc">What was it?</label><input type="text" id="add-desc" placeholder="e.g. Weekly shop at Whole Foods" required maxlength="80"></div>
      <div class="field"><label for="add-cat">Category</label><select id="add-cat">${CATEGORIES.map((cat) => `<option>${cat}</option>`).join('')}</select></div>
      <div class="field"><label for="add-amount">Amount ($)</label><input type="number" id="add-amount" min="0.01" step="0.01" placeholder="0.00" required></div>
      <button type="submit" class="btn">Add expense</button>
    </form>
    <p class="hint" id="add-note" style="margin:0"></p>
  </section>

  <section class="card" style="margin-top:16px" aria-label="Transactions">
    <div class="toolbar">
      <div class="field"><label for="filter-cat">Show category</label>
        <select id="filter-cat">
          <option${filterCategory === 'All' ? ' selected' : ''}>All</option>
          ${CATEGORIES.map((cat) => `<option${filterCategory === cat ? ' selected' : ''}>${cat}</option>`).join('')}
        </select>
      </div>
      <p style="margin:0 0 8px"><strong id="summary-line"></strong></p>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th class="num">Actions</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="5" class="hint">No transactions in this category yet.</td></tr>'}</tbody>
      <tfoot><tr class="total"><td colspan="3">Shown total (${sorted.length} transaction${sorted.length === 1 ? '' : 's'})</td><td class="num">${money(visibleTotal)}</td><td></td></tr></tfoot>
    </table></div>
    <p class="hint" style="margin:12px 0 0">Month total across all categories: <strong>${money(total)}</strong> — biggest category is ${topCategory(byCat)} at ${money(Math.max(...Object.values(byCat)))}.</p>
  </section>`;

  document.getElementById('summary-line').textContent =
    filterCategory === 'All'
      ? `${state.transactions.length} transactions · ${money(total)} spent`
      : `${sorted.length} in ${filterCategory} · ${money(visibleTotal)}`;

  document.getElementById('filter-cat').addEventListener('change', (event) => {
    filterCategory = event.target.value;
    render(mount);
  });

  document.getElementById('add-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const date = document.getElementById('add-date').value;
    const description = document.getElementById('add-desc').value.trim();
    const category = document.getElementById('add-cat').value;
    const amount = Number(document.getElementById('add-amount').value);
    if (!date || !description || !(amount > 0)) return;
    state.transactions.push({ id: nextId('t'), date, description, category, amount });
    saveState();
    document.getElementById('add-note').textContent = `Added “${description}” — ${money(amount)} in ${category}.`;
    render(mount);
    document.getElementById('add-note').textContent = `Added “${description}” — ${money(amount)} in ${category}.`;
  });

  mount.querySelectorAll('[data-edit]').forEach((button) => {
    button.addEventListener('click', () => {
      editingId = button.closest('tr').dataset.id;
      render(mount);
    });
  });
  mount.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      const row = button.closest('tr');
      const id = row.dataset.id;
      const found = state.transactions.find((item) => item.id === id);
      if (found && window.confirm(`Delete “${found.description}” (${money(found.amount)})?`)) {
        state.transactions = state.transactions.filter((item) => item.id !== id);
        saveState();
        render(mount);
      }
    });
  });
  mount.querySelectorAll('[data-save-edit]').forEach((button) => {
    button.addEventListener('click', () => {
      const row = button.closest('tr');
      const id = row.dataset.id;
      const found = state.transactions.find((item) => item.id === id);
      if (!found) return;
      const date = row.querySelector('[data-edit-date]').value;
      const description = row.querySelector('[data-edit-desc]').value.trim();
      const category = row.querySelector('[data-edit-cat]').value;
      const amount = Number(row.querySelector('[data-edit-amount]').value);
      if (!date || !description || !(amount > 0)) return;
      Object.assign(found, { date, description, category, amount });
      editingId = null;
      saveState();
      render(mount);
    });
  });
  mount.querySelectorAll('[data-cancel-edit]').forEach((button) => {
    button.addEventListener('click', () => {
      editingId = null;
      render(mount);
    });
  });
}

function topCategory(byCat) {
  return Object.entries(byCat).sort((a, b) => b[1] - a[1])[0][0];
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function escapeAttr(text) {
  return escapeHtml(text).replace(/"/g, '&quot;');
}
