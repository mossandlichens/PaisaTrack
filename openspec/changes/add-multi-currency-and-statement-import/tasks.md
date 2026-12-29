# Tasks

## 1. Foundations

- [ ] 1.1 Call the Frankfurter v2 API (currency list, a rate for a weekday and for a Saturday, a time series), record the real responses as test fixtures, and note the weekend behaviour in design.md; verify the fixtures parse in a unit test
- [x] 1.2 Add `formatMoney`, region→currency and time zone→country tables and `detectCurrency`, with unit tests for en-US, en-IN, a language without a region, a time zone only, and the unknown case (INR)
- [x] 1.3 Add settings storage (`paisatrack.settings`) and a `useMoney()` hook; verify with unit tests that a saved choice beats the detected currency and survives a reload
- [x] 1.4 Move every `formatINR` call site and the "₹" wording in `validation.js` to `useMoney`, keeping ₹ output identical; verify the existing 79 unit tests and E2E tests still pass unchanged

## 2. Exchange rates

- [ ] 2.1 Build the rate client (supported list, rate by date, time series) with the localStorage cache and a fetch timeout; verify with unit tests for cache reuse (second call makes no request), a failed request and an unsupported currency
- [ ] 2.2 Add the unit test that the request URL holds only currency codes and a date, and add `connect-src https://api.frankfurter.dev` to both nginx CSP headers and `csp.test.js`; verify `npm test` and a request through the built nginx image

## 3. Currency in expenses

- [ ] 3.1 Add currency, rate, converted amount and rate-date fields to `ExpenseForm` with offline and manual-rate handling, accessible labels and error text; verify with component tests and an axe check at 390 px
- [x] 3.2 Save and read `currency`, `rate` and `rateBase` in the data context with the INR default for old data; verify a unit test over old-format data
- [x] 3.3 Show the original and converted amounts in the Expenses list and add `currency` and `rate` to CSV export and import (older files still import); verify the round trip and the old-header scenario in unit and Playwright tests

## 4. Main currency everywhere

- [x] 4.1 Add the currency picker to the sidebar and the mobile Settings sheet with the first-use notice; verify Playwright tests for the en-US and Asia/Kolkata detection scenarios (browser locale and time zone set in the test) and the manual override after reload
- [ ] 4.2 Use converted amounts in the Dashboard, Reports and Categories totals, charts and budget alerts, with the "Converting…" and "estimate" states; verify with a Playwright test using a mocked rate service and a 390 px axe scan of each screen in both themes
- [x] 4.3 Seed default budgets and sample data only for ₹ and switch to ₹ when the sample is loaded; verify the two scenarios in unit and Playwright tests

## 5. Statement parsing

- [ ] 5.1 Add the statement parser (delimiter and BOM detection, preamble skipping, date formats, amount formats, debit/credit columns) with unit tests using fixtures that resemble common Indian bank CSV layouts
- [ ] 5.2 Add column guessing and saved mappings keyed by header row; verify a test that a second file with the same header skips the mapping step
- [ ] 5.3 Add category suggestion and duplicate detection; verify with unit tests for the learned-from-history, no-suggestion and imported-twice scenarios

## 6. Import screens

- [ ] 6.1 Build the `/import` route with the choose and map steps, linked from Expenses and Reports; verify Playwright tests for guessed columns, remembered mapping and a non-statement file, plus an axe scan
- [ ] 6.2 Build the preview and result steps: row table, per-row and bulk category, credits skipped, foreign rows with rates, duplicates deselected, confirm, and the announced result; verify Playwright tests for every scenario in the statement-import spec including "nothing saved without confirming" and "no network request contains the file contents"
- [ ] 6.3 Add the format help table and the "Download sample file" button to the choose step (and a link from the Reports import), generated from the user's categories and main currency; verify a test that the downloaded sample imports unchanged with automatic mapping, a unit test of the generator, and an axe scan
- [ ] 6.4 Check the preview at 390 px (stacked rows, no horizontal page scroll), by keyboard only, in dark mode and at 320 px reflow; verify an axe scan of both steps

## 7. Delivery

- [ ] 7.1 Update README (currencies, importing a statement, privacy note about rate requests), CHANGELOG and the in-app version to 1.1.0; verify `npm run lint`, `npm run spec:validate`, `npm test -- --run` and `npm run test:e2e` pass
- [ ] 7.2 Verify the Pages build (`BASE_PATH=/PaisaTrack/`) runs the rate lookup and an import end to end

## Workflow follow-up

- Move PAIS-31 and PAIS-32 to Done and archive with `openspec archive add-multi-currency-and-statement-import` after release
