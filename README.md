# PaisaTrack

Expense tracker single page application: log spending by category, track monthly budgets and see insights.

- **Plan:** [PaisaTrack – Project Plan](https://mossandlichens.atlassian.net/wiki/spaces/PTR/pages/6094849) (Confluence)
- **Design:** [PaisaTrack app design](https://claude.ai/artifact/WQL7LiZh4onarAXrhyUueQ) (Claude Design)
- **Backlog:** Jira project `PAIS` — Sprint 1 covers PAIS-5 to PAIS-15

## Design

The screens are designed in Claude Design ([open the canvas](https://claude.ai/artifact/WQL7LiZh4onarAXrhyUueQ)). Screenshots of the WCAG 2.2 AA version are in `docs/design/`.

### Desktop

| Dashboard                                                                                                                                                                | Expenses                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| ![Dashboard on desktop: budget alert, summary cards, category donut chart, 6-month bar chart, recent expenses and budgets](docs/design/paisatrack-dashboard-desktop.png) | ![Expenses list on desktop: search, filters, sorting, table with edit and delete, pagination](docs/design/paisatrack-expenses-desktop.png) |

| Categories                                                                                                                            | Monthly report                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Categories on desktop: category cards with budget progress and an add-category form](docs/design/paisatrack-categories-desktop.png) | ![Monthly report on desktop: summary cards, budget vs actual chart and category breakdown table](docs/design/paisatrack-monthly-report-desktop.png) |

### Mobile

| Dashboard                                                                                                                                                                    | Add expense                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <img src="docs/design/paisatrack-dashboard-mobile.png" width="300" alt="Dashboard on mobile: month total, budget alert, top categories, recent expenses and bottom tab bar"> | <img src="docs/design/paisatrack-add-expense-mobile.png" width="300" alt="Add expense on mobile: amount, category buttons, date, payment method, note, save and cancel"> |

### The built app

Screenshots of the running app with sample data are in `docs/screenshots/` (light and dark theme).

| Light                                                                                                     | Dark                                                                                                    |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| ![Dashboard in light theme](docs/screenshots/dashboard-desktop-light.png)                                 | ![Dashboard in dark theme](docs/screenshots/dashboard-desktop-dark.png)                                 |
| <img src="docs/screenshots/dashboard-mobile-light.png" width="260" alt="Mobile dashboard in light theme"> | <img src="docs/screenshots/dashboard-mobile-dark.png" width="260" alt="Mobile dashboard in dark theme"> |

## Tech stack

| Area              | Choice                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| App               | React 18 + Vite 5, React Router 6                                                                          |
| Styling           | Tailwind CSS 3 with light and dark theme tokens (`src/lib/tokens.js`), self-hosted Inter and Space Grotesk |
| Charts            | Recharts                                                                                                   |
| State and storage | React Context + `localStorage` (`useLocalStorage`, `useExpenses`, `useCategories`)                         |
| Tests             | Vitest + React Testing Library (unit), Playwright + axe-core (E2E and accessibility)                       |
| Delivery          | Docker (multi-stage, Nginx), GitHub Actions, GHCR                                                          |

## Getting started

```bash
nvm use            # Node 20
npm ci
npm run dev        # http://localhost:5173
```

Open the dashboard and choose **Load sample data** to see the app with example expenses.

### Light and dark theme

The app follows your device's light or dark setting. To choose yourself:

- **Desktop:** use **Theme** (System, Light, Dark) at the bottom of the sidebar.
- **Phone:** tap the **Settings** (gear) button at the top right, then choose under **Theme**.

The choice is saved in your browser and applied before the page first paints, so there is no flash of the other theme.

Colours live in `src/lib/tokens.js` (both themes) and `CATEGORY_COLORS` in `src/lib/constants.js`; Tailwind reads them as CSS variables. `src/lib/tokens.test.js` checks every pair meets WCAG contrast (4.5:1 text, 3:1 graphics). If you change the inline theme script in `index.html`, update its `sha256` hash in the `nginx.conf` Content Security Policy; `src/lib/csp.test.js` fails until they match.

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

## Specs (OpenSpec)

Behaviour is specified with [OpenSpec](https://github.com/Fission-AI/OpenSpec) in `openspec/`:

```text
openspec/
  config.yaml          project context and rules for proposals, specs, design and tasks
  specs/<capability>/  what the app does today (source of truth)
  changes/<change>/    proposed work: proposal.md, design.md, tasks.md, spec deltas
  changes/archive/     completed changes
```

| Capability         | Covers                                                      |
| ------------------ | ----------------------------------------------------------- |
| `expense-tracking` | Add, edit, delete, validation, browser storage, sample data |
| `expense-list`     | Table, search, filters, sorting, pagination, CSV export     |
| `category-budgets` | Categories, colours, monthly budgets and status             |
| `dashboard`        | Month view, summary cards, charts, budget alert             |
| `monthly-report`   | Budget vs actual, breakdown table, CSV export and import    |
| `accessibility`    | WCAG 2.2 AA requirements                                    |
| `app-delivery`     | Serving, security headers, caching, release gates, rollback |
| `appearance`       | Light and dark theme and how the user chooses it            |

Open change: `add-production-deploy` (PAIS-28). Archived: `2026-12-21-add-dark-mode` (PAIS-24).

Workflow for new work:

1. Propose: `npx openspec new change <name>`, or in Claude Code `/openspec-propose "<idea>"`
2. Review the proposal, spec deltas and tasks in a pull request
3. Implement: `/openspec-apply-change <name>` and tick tasks in `tasks.md`
4. Archive after release: `npx openspec archive <name>` (merges the deltas into `openspec/specs/`)

`npm run spec:validate` checks every spec and change; CI runs it on each pull request. `npx openspec view` opens a dashboard.

## Docker

```bash
docker compose up -d --build     # http://localhost:8080
docker build -t paisatrack:1.0.0 .
```

The image builds with Node and serves `dist/` from Nginx (about 25 MB, no Node at runtime). `nginx.conf` sends every route to `index.html`, so refreshing `/expenses` works, and adds security headers including a strict Content Security Policy.

## CI/CD (`.github/workflows/ci.yml`)

1. **test** – lint, OpenSpec validation, unit tests, build (every pull request and push)
2. **e2e** – builds the Docker image, runs the full Playwright + axe suite against it; uploads the report on failure
3. **build-and-push** – on `main`: builds, scans with Trivy (fails on fixable critical/high), pushes `ghcr.io/<owner>/paisatrack:latest` and `:<sha>`
4. **deploy** – runs once configured: set repository variable `PRODUCTION_URL` and secret `DEPLOY_HOOK_URL` (your host's deploy hook) in a `production` environment. It triggers the deploy and smoke-tests the live site.

Each build stamps its commit into the page as `<meta name="app-version" content="<sha>">` (`build/app-version.js`; `dev` for local builds). After triggering a deploy, the pipeline polls the live site until that value matches the commit (up to 10 minutes) and only then runs the smoke tests, so it never tests the old version by mistake. You can check what's live with:

```bash
curl -s https://YOUR-DOMAIN | grep app-version
```

Rollback: redeploy the previous image tag.

## Accessibility

The design targets WCAG 2.2 AA: 4.5:1 text contrast, 3:1 for controls and chart colours, visible focus, skip link, labelled fields with announced errors, 44 px touch targets, text alternatives for charts. axe-core runs on every page in CI, in both themes. `e2e/accessibility-extra.spec.js` also automates a keyboard-only flow, reflow at 400% zoom (320 px) and WCAG 1.4.12 text spacing. A manual screen reader pass is still tracked in PAIS-25.

## Importing a bank statement

Open **Import** in the menu. Upload a CSV (a sample file is offered on the first step), choose automatic detection or map the columns yourself, fix any rows marked with errors, and confirm. The file is read in your browser and never uploaded; only the transactions you import are saved on your device. Undo any import from **Import history**. Excel and PDF files are planned (phases B and C) and are not supported yet.

## Not yet built (backlog)

- Production hosting choice and deploy hook (PAIS-28)

## Hosting at apps.mossandlichens.com/paisatrack/

CI publishes `ghcr.io/mossandlichens/paisatrack:latest`, built for the `/paisatrack/` path
(`BASE_PATH` build arg; build locally with `BASE_PATH=/paisatrack/ docker compose up -d --build`).

On the apps server:

```sh
docker pull ghcr.io/mossandlichens/paisatrack:latest
docker run -d --name paisatrack --restart unless-stopped -p 127.0.0.1:8083:80 \
  ghcr.io/mossandlichens/paisatrack:latest
```

Then route the path to it in the server's reverse proxy, next to `/dosha-quiz/`. For nginx:

```nginx
location /paisatrack/ { proxy_pass http://127.0.0.1:8083; }
```

The container accepts both `/paisatrack/...` and prefix-stripped requests, so either proxy style works.
To update: `docker pull` again, then `docker rm -f paisatrack` and re-run. To roll back, run the
`:<previous-commit-sha>` tag instead of `:latest`.

For automatic releases, set `PRODUCTION_URL=https://apps.mossandlichens.com` and `DEPLOY_HOOK_URL`
in the GitHub `production` environment.

## E2E Dashboard

After each CI/CD run on `main`, the workflow **Publish E2E** builds a dashboard of the end-to-end results (latest run, the last 20 runs, and every test by file, failures first). **Publish site** puts it online next to the app at `https://<owner>.github.io/<repo>/e2e/`, for example <https://mossandlichens.github.io/PaisaTrack/e2e/>.

- Playwright writes `test-results/playwright.json`; CI uploads it as the `end-to-end-results` artifact, also when tests fail.
- Build a dashboard locally with `node scripts/build-dashboard.js` after putting a report at `dashboard/input/playwright.json`; the page is `dashboard/site/index.html`.
- The history is kept as the `dashboard-history` artifact (90 days). The page loads nothing from the network.

## Releasing a version

1. Move the `[Unreleased]` notes in `CHANGELOG.md` under the new version and date.
2. Run `npm version <patch|minor|major> --no-git-tag-version`, commit and merge to `main` through a pull request.
3. Tag the merge commit: `git tag vX.Y.Z && git push origin vX.Y.Z`.

CI checks the tag matches `package.json`, then publishes `ghcr.io/mossandlichens/paisatrack:X.Y.Z`
(alongside the commit SHA tag). The app shows `vX.Y.Z · <commit>` in the sidebar and mobile Settings.
Roll back by running an earlier `X.Y.Z` tag instead of `latest`.

## Hosting on GitHub Pages

Like TaskFlow, the app can be published as a static site at
`https://mossandlichens.github.io/PaisaTrack/`. The `Publish site` workflow (`.github/workflows/pages.yml`)
builds the exact commit that passed `CI/CD` on `main` with `BASE_PATH=/PaisaTrack/`, adds a `404.html`
copy of `index.html` so links such as `/PaisaTrack/expenses` open the app, and deploys it.

One-time setup: repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Free GitHub plans only offer Pages for public repositories.
