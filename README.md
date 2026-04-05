# Finance Dashboard

A single-page **finance dashboard** built with **React (Vite + TypeScript)**. It uses **mock/seed data**, **Zustand** for state (with **localStorage** persistence for transactions, role, and theme), **Recharts** for charts, and **Tailwind CSS** for layout and styling.

## Setup

Requirements: **Node.js 18+** and npm.

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (typically `http://localhost:5173`).

Other commands:

```bash
npm run build    # production build to dist/
npm run preview  # serve production build locally
npm run lint     # ESLint
```

## Features (assignment mapping)

### Dashboard overview

- **Summary cards**: total balance (income − expenses), total income, total expenses.
- **Time-based chart**: running **balance trend** by month (area chart).
- **Categorical chart**: **spending breakdown** by category (donut + legend).

### Transactions

- Table columns: **date**, **description**, **category**, **type** (income/expense), **amount**.
- **Search** across description, category, and amount text.
- **Filters**: type (all/income/expense) and category; **Clear filters** resets them.
- **Sort**: click **Date** or **Amount** headers to toggle ascending/descending.

### Role-based UI (simulated)

- Use the header **Role** dropdown:
  - **Viewer**: read-only — no add/edit actions.
  - **Admin**: can **Add transaction** and **Edit** rows in the table.

### Insights

- Cards derived from the data, including **highest spending category**, **month-over-month net cash flow**, and a rough **savings rate**.

### State management

- **Zustand** store (`src/store/financeStore.ts`) holds transactions, role, theme, filters, and sort.
- **Persist** middleware saves transactions, role, and theme to `localStorage` under the key `finance-dashboard`.
- Filters and sort are intentionally **session-only** (reset on full page reload) for a cleaner evaluation flow.

### UI / UX

- Responsive layout (stacked on small screens, grid on large).
- **Dark mode**: cycles **light → dark → system** via the theme button; `system` follows OS preference.
- **Empty states** when there is no data or no filter matches.
- **Export**: download transactions as **JSON** or **CSV** from the header.
- **Reset demo** restores the original seed dataset (with confirmation).

## Project structure (high level)

- `src/data/seed.ts` — demo transactions.
- `src/store/financeStore.ts` — store, selectors, derived metrics for charts.
- `src/components/` — layout pieces (header, summary, charts, transactions, insights, modal).
- `src/utils/` — formatting and insight text helpers.

## Approach

The goal was a **clear information hierarchy**: balances first, then trends and breakdown, then insights and the detailed table. **RBAC** is intentionally minimal: a single role field toggles visible actions, which matches the assignment’s “simulate on the frontend” requirement. Charts and insights recompute from the same transaction list so the UI stays consistent when admins edit data.

---

Evaluation note: this project is intended as a **frontend exercise** only; there is no backend or real authentication.
