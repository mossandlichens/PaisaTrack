## 1. Dashboard

- [x] 1.1 Add the report reader, history and page builder as pure functions; verify with unit tests for nested suites, stopped runs, counts, the 20-run limit, usual times and escaped markup
- [x] 1.2 Write the JSON report from Playwright; verify the file is produced by an E2E run
- [x] 1.3 Add an E2E test that builds the dashboard from a fixture and runs axe in light and dark at 390 px

## 2. Workflows

- [x] 2.1 Upload `end-to-end-results` from CI also when tests fail
- [x] 2.2 Add the `Publish E2E` workflow
- [x] 2.3 Make `Publish site` run after `Publish E2E`, build the newest passing commit and add the dashboard at `/e2e/`
- [ ] 2.4 Verify on GitHub that `/e2e/` is online after the first push to main

## 3. Delivery

- [x] 3.1 Document the dashboard in the README
- Move PAIS-38 to Done and archive with `openspec archive add-e2e-dashboard` after 2.4
