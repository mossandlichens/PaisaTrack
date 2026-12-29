## 0. Standards and design

- [ ] 0.1 Add `src/components/ui` primitives used by the new screens (Card, Badge, Field, Dialog, AlertDialog, toast) on the existing theme tokens, with component tests and an axe check in light and dark
- [ ] 0.2 Add the feature folders with `index.js` entry points and an ESLint rule that blocks imports into a feature's internals; verify with a lint test
- [ ] 0.3 Update the Claude Design canvas with the six wizard steps, accounts, rules and history, in TaskFlow's look, at desktop and 390 px; link it in the README

## 1. Data model and storage (phase A)

- [x] 1.1 Add optional expense fields `accountId`, `reference`, `balance`, `importId`, `editedAt`; keep them on edit; verify with unit tests for old data, hand-added and imported expenses
- [x] 1.2 Add accounts to `DataContext` (create, rename, delete with expenses kept) and `paisatrack.accounts` storage; verify with unit tests for the four account scenarios
- [x] 1.3 Add `addMany(expenses, record)` and `undoImport(importId)` and the `paisatrack.imports` history; verify with unit tests for one-step commit, undo, edited warning count and undo twice

## 2. Reading files (phase A, CSV)

- [x] 2.1 Add the file type sniffer and size and row limits with their messages; verify with unit tests for renamed files, unsupported types and a 12 MB file
- [x] 2.2 Add the CSV reader (delimiter, BOM, quotes, preamble, ragged rows); verify with unit tests on synthetic files
- [ ] 2.3 Add the Web Worker wrapper with a 30 s timeout and failure message; verify with a unit test using a fake worker and an E2E test with a malformed file

## 3. Detection and normalising

- [x] 3.1 Add the synonym dictionary and header-row finder; verify with unit tests for preambles and the different header wordings
- [x] 3.2 Add content-based column classification and confidence scoring; verify with a unit test for a file with no header
- [x] 3.3 Add date format detection with the region tie-break and Excel serials; verify with unit tests for D/M/Y, M/D/Y, Y-M-D, month names and ambiguous data
- [x] 3.4 Add number parsing and currency detection (separators, brackets, trailing minus, Dr/Cr, symbols); verify with unit tests for every format in the spec
- [x] 3.5 Add amount layouts (signed, debit and credit, type column) and credit skipping; verify with unit tests for the three layouts
- [x] 3.6 Add the balance check and sign-convention hint; verify with unit tests for a matching and a flipped file

## 4. Categories, rules and duplicates

- [x] 4.1 Add categorisation rules storage and matching (order, case, deleted category); verify with unit tests for first-rule-wins and reorder
- [x] 4.2 Add suggestions from past expenses and the "Other, check category" fallback; verify with unit tests for learned and no-match
- [x] 4.3 Add duplicate detection against existing expenses and within the file; verify with unit tests for the five duplicate scenarios
- [x] 4.4 Add row validation with the exact messages; verify with unit tests for date, amount and rate errors

## 5. Mapping templates

- [x] 5.1 Add header fingerprints and template storage (save, match, skip when not fitting, rename, delete); verify with unit tests for save, reuse, non-matching and delete

## 6. Wizard screens (phase A)

- [ ] 6.1 Build the wizard shell: provider, six routes, step list, focus to heading, cancel discards; verify with Playwright tests for progress, back keeps choices and cancel
- [x] 6.2 Build Upload file with format help, drop zone, file errors and "Download sample file"; verify with Playwright tests for the sample round trip and each file error
- [x] 6.3 Build Select import method (automatic preselected or not, with reasons); verify with Playwright tests for a recognised and an unrecognised file
- [x] 6.4 Build Map columns (raw preview, selectors, formats, sign convention, first and last row, required fields, template save); verify with Playwright tests for manual mapping and template reuse
- [x] 6.5 Add account choice and creation inside the wizard; verify with Playwright tests with and without accounts
- [x] 6.6 Build Validate and preview: table, paging, edit row, exclude, bulk category, filters, errors, "Always categorise like this"; verify with Playwright tests for each scenario
- [x] 6.7 Build the phone preview as cards at 390 px; verify with a Playwright test for no sideways scroll
- [ ] 6.8 Build foreign-currency rows in the preview (original amount, rate field, "Enter the exchange rate"); verify with Playwright tests (needs the rate client from `add-multi-currency`)
- [x] 6.9 Build Confirm import (counts, account, currencies, error list, disabled button, storage size check) and Import summary (counts, status announcement, link to history); verify with Playwright tests for the counts example

## 7. Accounts, rules and history screens

- [x] 7.1 Build the accounts screen and the Account field and filter on the expense form and list; verify with Playwright tests and axe
- [x] 7.2 Build the rules screen with move up and down; verify with Playwright tests including keyboard reorder, and axe
- [x] 7.3 Build the history screen and the undo dialog (focus trap, edited warning); verify with Playwright tests and axe
- [x] 7.4 Mark imported expenses in the list; verify with a Playwright test

## 8. Security and privacy

- [x] 8.1 Add CSV export protection for cells starting with =, +, - or @; verify with a unit test and the existing export E2E test
- [x] 8.2 Add a Playwright test that records network requests during an import and asserts no request carries file contents or the password
- [ ] 8.3 Add tests for formula cells, markup in descriptions and account numbers in the preamble not reaching storage

## 9. Excel files (phase B)

- [ ] 9.1 Add the XLSX reader with sheet choice and password prompt; verify with unit tests on generated workbooks and a Playwright test for a three-sheet file
- [ ] 9.2 Add the XLS reader once the install source is decided (see design risks); verify with a generated .xls fixture, or document the "save as XLSX" message if it is not shipped

## 10. PDF files (phase C)

- [ ] 10.1 Add the PDF reader with pdf.js in a worker, row and column rebuilding, and `worker-src 'self'` in the nginx CSP and `csp.test.js`; verify with unit tests on generated PDFs for single-line, wrapped and multi-page tables
- [ ] 10.2 Add the PDF password prompt and the scanned-PDF message; verify with Playwright tests

## 11. Quality and delivery

- [ ] 11.1 Run axe on all six wizard steps plus accounts, rules and history in light and dark at 390 px; verify no violations
- [ ] 11.2 Add a test that imports a 20,000-row file and checks paging and time to preview; verify it stays responsive
- [x] 11.3 Update README (supported files, privacy, limits, the code standards for new features), CHANGELOG and the in-app version
- [ ] 11.4 Verify the Pages build runs an import end to end

## 12. Jira

- Move PAIS-32, PAIS-34, PAIS-35 and PAIS-36 to Done and archive with `openspec archive add-statement-import-wizard` after release
