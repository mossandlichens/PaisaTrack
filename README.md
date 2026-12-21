# PaisaTrack

Expense tracker single page application: log spending by category, track monthly budgets and see insights.

- **Plan:** [PaisaTrack – Project Plan](https://mossandlichens.atlassian.net/wiki/spaces/PTR/pages/6094849) (Confluence)
- **Design:** [PaisaTrack app design](https://claude.ai/artifact/WQL7LiZh4onarAXrhyUueQ) (Claude Design)
- **Backlog:** Jira project `PAIS` — Sprint 1 covers PAIS-5 to PAIS-15

## Tech stack

| Area              | Choice                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------- |
| App               | React 18 + Vite 5, React Router 6                                                           |
| Styling           | Tailwind CSS 3 (design tokens in `tailwind.config.js`), self-hosted Inter and Space Grotesk |
| Charts            | Recharts                                                                                    |
| State and storage | React Context + `localStorage` (`useLocalStorage`, `useExpenses`, `useCategories`)          |
| Tests             | Vitest + React Testing Library (unit), Playwright + axe-core (E2E and accessibility)        |
| Delivery          | Docker (multi-stage, Nginx), GitHub Actions, GHCR                                           |

## Getting started

```bash
nvm use            # Node 20
npm ci
npm run dev        # http://localhost:5173
```

Open the dashboard and choose **Load sample data** to see the app with example expenses.

## Scripts

| Command                                           | What it does                                                 |
| ------------------------------------------------- | ------------------------------------------------------------ |
| `npm run dev`                                     | Start the dev server                                         |
| `npm run build` / `npm run preview`               | Production build / preview it                                |
| `npm run lint`                                    | ESLint                                                       |
| `npm run format`                                  | Prettier                                                     |
| `npm test`                                        | Vitest in watch mode (`npm test -- --run` for a single run)  |
| `npx playwright install --with-deps`              | Install browsers for E2E (once)                              |
| `npm run test:e2e`                                | Playwright E2E + accessibility suite (starts the dev server) |
| `BASE_URL=http://localhost:8080 npm run test:e2e` | Run E2E against the Docker container                         |
| `npm run test:smoke`                              | Only `@smoke` tests (used after deploys)                     |

Tip: to use an installed Chrome instead of Playwright's browsers, set `CHROME_PATH=/path/to/chrome`.

## Project structure

```text
src/
  components/   Layout (sidebar, mobile tab bar, skip link), charts, dialog, shared UI
  context/      DataProvider: expenses and categories in localStorage
  hooks/        useLocalStorage, useExpenses, useCategories, useMonthOptions
  lib/          formatting (₹, dates), calculations, CSV, validation, sample data
  pages/        Dashboard, Expenses, ExpenseForm, Categories, Reports, NotFound
e2e/            Playwright specs (E2E-01 … E2E-11) and axe accessibility checks
```

### Routes

| Route                                 | Page                                                   |
| ------------------------------------- | ------------------------------------------------------ |
| `/`                                   | Dashboard                                              |
| `/expenses`                           | Expense list with search, filters, sorting, CSV export |
| `/expenses/new`, `/expenses/:id/edit` | Add / edit expense                                     |
| `/categories`                         | Categories and monthly budgets                         |
| `/reports`                            | Monthly report with CSV import and export              |

## Docker

```bash
docker compose up -d --build     # http://localhost:8080
docker build -t paisatrack:1.0.0 .
```

The image builds with Node and serves `dist/` from Nginx (about 25 MB, no Node at runtime). `nginx.conf` sends every route to `index.html`, so refreshing `/expenses` works, and adds security headers including a strict Content Security Policy.

## CI/CD (`.github/workflows/ci.yml`)

1. **test** – lint, unit tests, build (every pull request and push)
2. **e2e** – builds the Docker image, runs the full Playwright + axe suite against it; uploads the report on failure
3. **build-and-push** – on `main`: builds, scans with Trivy (fails on fixable critical/high), pushes `ghcr.io/<owner>/paisatrack:latest` and `:<sha>`
4. **deploy** – runs once configured: set repository variable `PRODUCTION_URL` and secret `DEPLOY_HOOK_URL` (your host's deploy hook) in a `production` environment. It triggers the deploy and smoke-tests the live site.

Rollback: redeploy the previous image tag.

## Accessibility

The design targets WCAG 2.2 AA: 4.5:1 text contrast, 3:1 for controls and chart colours, visible focus, skip link, labelled fields with announced errors, 44 px touch targets, text alternatives for charts. axe-core runs on every page in CI; manual keyboard and screen reader checks are tracked in PAIS-25.

## Not yet built (backlog)

- Dark mode (PAIS-24)
- Production hosting choice and deploy hook (PAIS-28)
