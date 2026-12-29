## Context

CI/CD runs E2E tests against the Docker image, and `Publish site` puts the app on GitHub Pages. TaskFlow (`mossandlichens/taskflow-spa`) chains three workflows: checks, then `Publish E2E`, then `Publish site`, and keeps the run history as an artifact.

## Decisions

- **Three workflows in a chain.** CI/CD uploads `end-to-end-results`. `Publish E2E` (on `workflow_run` of CI/CD, push to main only, never forks) downloads it and the saved `dashboard-history`, builds the page and uploads `e2e-dashboard` and the new history. `Publish site` runs after `Publish E2E`, builds the app at the newest commit that passed CI, adds the newest dashboard from main and publishes the whole site. Only `Publish site` publishes, because each publish replaces the whole site.
- **Separate workflow so a dashboard problem never changes the CI result.** A failed dashboard leaves the previous one online.
- **History is an artifact, not a branch.** The last 20 runs are kept in `dashboard-history` (90 days), written only by the workflow on main. A run without a complete report is stored as "stopped".
- **Plain JavaScript, no dependency.** `readRun`, `addRun` and the page are pure functions with unit tests; the page is one static HTML file with inline CSS and no script and no network request.
- **Accessibility.** Outcomes are shown as text and a symbol as well as colour; the trend bars are links with a text label and failed runs use a pattern; tables have header cells; groups are `details` elements opened when they hold a failure; light and dark colours follow the device; it reflows at 390 px.
- **Skipped tests do not fail the run.** PaisaTrack's mobile-only tests are skipped on desktop projects on purpose, so they are counted and shown but not treated as failures.

## Risks / Trade-offs

- Artifact retention (90 days) limits the history if main is quiet; the dashboard then shows the runs that remain.
- The first publish after this change has no history and shows one run.

## Migration Plan

Merge the change. The next push to main produces the first dashboard at `/<repo>/e2e/`. Rolling back removes the workflow and the folder disappears at the next publish.
