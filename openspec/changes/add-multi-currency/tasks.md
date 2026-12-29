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

## 5. Delivery

- [ ] 5.1 Update README (currencies, privacy note about rate requests), CHANGELOG and the in-app version to 1.1.0; verify `npm run lint`, `npm run spec:validate`, `npm test -- --run` and `npm run test:e2e` pass
- [ ] 5.2 Verify the Pages build (`BASE_PATH=/PaisaTrack/`) runs the rate lookup end to end

## Workflow follow-up

- Move PAIS-31 to Done and archive with `openspec archive add-multi-currency` after release
