// HomeLedger bootstrap: restore saved state, start the router, wire the footer reset.
import { loadState, resetState } from './data.js';
import { initRouter, renderRoute } from './router.js';

loadState();
initRouter();

document.getElementById('reset-sample').addEventListener('click', () => {
  if (window.confirm('Reset everything back to the November 2026 sample data?')) {
    resetState();
    renderRoute();
  }
});
