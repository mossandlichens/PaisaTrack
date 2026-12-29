# Proposal

## Why

The end-to-end and accessibility results only exist inside GitHub Actions logs. Anyone who wants to know whether the app works must open a run and read a log. TaskFlow publishes a dashboard of its E2E results next to the app, and PaisaTrack should too.

## What Changes

- After each CI/CD run on main, a new workflow `Publish E2E` builds a static E2E Dashboard from the Playwright JSON report and the last 20 runs.
- The `Publish site` workflow adds the dashboard to the GitHub Pages site at `/e2e/`, next to the app. The app stays at the newest commit that passed CI.
- The dashboard shows the latest run (counts, duration, outcome), a bar for each of the last 20 runs, and every test grouped by file, with failures first, retries and a note when a test is slower than usual.
- Playwright also writes `test-results/playwright.json`, and CI uploads it as the `end-to-end-results` artifact, also when tests fail.

Jira: PAIS-38. Out of scope: screenshots or traces on the dashboard, notifications, dashboards for unit tests, results from pull requests.

## Capabilities

### Modified Capabilities
- `app-delivery`: publishes an E2E Dashboard with the app.

## Impact

- Code: `scripts/build-dashboard.js` and `scripts/lib/*`, `playwright.config.js` (JSON reporter), `.github/workflows/ci.yml`, `publish-e2e.yml` (new), `pages.yml`.
- No change to the app itself. No new dependencies.
