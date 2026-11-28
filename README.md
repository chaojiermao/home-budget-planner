[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/chaojiermao/homeledger-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/chaojiermao/homeledger-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# HomeLedger — a household budget site

HomeLedger is a household budget site: plan the month, track every expense, save toward goals, and never miss a bill. It is a working app, not a mock-up — every control does what it says — preloaded with one realistic sample household month (the Alvarez household, November 2026, figures in USD), and it runs entirely from its own static files: no build step, no network requests, no libraries.

Built for make.fun's [“Make the best household budget site” competition](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## What it does

- **Dashboard** — the month at a glance: income, spent, remaining and savings-rate cards; a spending-by-category donut chart drawn by the site's own SVG code; a budget snapshot; recent transactions; upcoming bills; savings-goal progress.
- **Budget Planner** — a monthly limit for each category with a progress bar. Edit any limit and the spent, remaining and plan totals recalculate live; reset to the sample limits any time.
- **Expense Tracker** — the full transaction table with a working add form, inline edit, delete, and a category filter, plus a live month summary. Edits are saved in the browser (localStorage) and the sample data can be restored from the footer.
- **Savings Goals** — emergency fund, family holiday and new laptop, each with a progress ring, a monthly-contribution calculator that moves the projected finish date as you type, and a deposit logger.
- **Bills & Reports** — the month's bills with due dates and paid/upcoming status (mark a bill paid and the counts update), plus a this-month vs last-month comparison by category with bars and percentage changes.

## How it is built

Plain static files under `app/`, no build step, no external requests of any kind — every script, style and image is a file under `app/`. The source is split into files with one clear job each:

| File | Job |
| --- | --- |
| `app/index.html` | Page shell, navigation, footer |
| `app/style.css` | The whole design: palette, cards, tables, phone layout |
| `app/js/main.js` | Bootstrap: restore saved state, start the router |
| `app/js/router.js` | Hash routes; views load on demand so the first load stays small |
| `app/js/data.js` | Sample household month, state store, derived totals |
| `app/js/charts.js` | The site's own SVG donut, progress rings and bars |
| `app/js/views-dashboard.js` | Dashboard view |
| `app/js/views-planner.js` | Budget planner view |
| `app/js/views-tracker.js` | Expense tracker view |
| `app/js/views-goals.js` | Savings goals view |
| `app/js/views-reports.js` | Bills & reports view |

## Run it

```sh
node serve.ts            # serves app/ on http://localhost:8080
```

Open http://localhost:8080 in a desktop browser or on a phone. The layout adapts: navigation becomes a horizontal strip and the grids collapse to one column below 760 px.

## Screenshots

`screenshots/` holds four real renders of the site in headless Chrome (see `shots.json` for the views and sizes): the dashboard, the budget planner and the expense tracker at 1280×720, and the dashboard at phone size, 390×844.

## Hand-in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`vendor/makefun-frontend.ts` is the kit's copy, unchanged. License: MIT (see `LICENSE`).
