// HomeLedger router: hash routes, one view per section, views loaded on demand
// so the first load stays small (only the view being shown is fetched). Each
// view is imported with a literal path, so the dossier lists them under
// "Loaded later by import()" with their sizes.

const VIEWS = {
  dashboard: { file: () => import('./views-dashboard.js'), title: 'Dashboard' },
  planner: { file: () => import('./views-planner.js'), title: 'Budget Planner' },
  tracker: { file: () => import('./views-tracker.js'), title: 'Expense Tracker' },
  goals: { file: () => import('./views-goals.js'), title: 'Savings Goals' },
  bills: { file: () => import('./views-reports.js'), title: 'Bills & Reports' },
};

const loaded = {};

function routeFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const name = hash.split('/')[0] || 'dashboard';
  return VIEWS[name] ? name : 'dashboard';
}

export function currentRoute() {
  return routeFromHash();
}

export async function renderRoute() {
  const name = routeFromHash();
  const mount = document.getElementById('view');
  document.querySelectorAll('.mainnav a').forEach((link) => {
    link.classList.toggle('active', link.dataset.route === name);
  });
  document.title = `HomeLedger — ${VIEWS[name].title}`;
  if (!loaded[name]) {
    mount.innerHTML = '<p class="hint">Loading…</p>';
    loaded[name] = await VIEWS[name].file();
  }
  loaded[name].render(mount);
  // Signal to screenshot tooling that the view has rendered.
  window.__shotReady = true;
}

export function initRouter() {
  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}
