# Proposal

## Why

Retyping a month of bank transactions is the main reason people stop using an expense tracker. People hold their transactions in whatever their bank exports: CSV, Excel or PDF, with different column names, date styles, number styles and one amount column or two. PaisaTrack needs one import that does not depend on any particular bank, is quick when the file is recognised, can be steered by hand when it is not, and can be undone if it goes wrong.

## What Changes

- **A six-step import wizard:** Upload file → Choose method → Map columns → Validate and preview → Confirm → Summary.
- **Files:** CSV, XLSX, XLS and text-based PDF. The type is recognised from the file's content, not only its name. Password-protected PDF and XLSX files ask for the password.
- **Automatic import:** detects the header row, the columns, the date format, the number format, the currency and whether amounts are signed or split into debit and credit, or applies a mapping template saved earlier. Manual mapping is always available and is the fallback when detection is not confident.
- **Manual mapping:** shows the first rows of the file and lets the user map date, description, amount (or debit and credit), transaction type, currency, reference number, category and balance, and set the date and number format. A mapping can be saved as a named template and is applied automatically to later files with the same layout.
- **Bank accounts (new):** the user picks the account the transactions belong to, or creates one (name, currency, optional last four digits).
- **Categorisation rules (new):** descriptions are categorised by the user's rules, then by what past expenses suggest, and rows without a match go to "Other" and are flagged for a look. Rules are managed on their own screen and can be created from the preview.
- **Duplicates:** rows repeated inside the file and rows that already exist are detected, unselected, and say why.
- **Review before saving:** every row can be edited, excluded or corrected, errors are shown on the row with a plain message, and nothing is saved until the user confirms.
- **Summary and history (new):** a summary with total, imported, failed, skipped and duplicate counts, an import history, and **undo of a whole import**.
- **Privacy:** files are read in the browser only, never uploaded and never stored; only the resulting expenses, templates and history records are kept.
- **Standards:** new code and screens follow TaskFlow's standards (feature folders, pure rules, scenario-to-test ids, card and field look); existing screens and the tech stack are unchanged.
- Existing expenses gain optional fields (account, reference, balance, import). **BREAKING:** none; expenses without them behave exactly as before.

Depends on the `add-multi-currency` change (per-expense currency, exchange rates). Jira: PAIS-32 (wizard), PAIS-34 (accounts), PAIS-35 (categorisation rules), PAIS-36 (history and undo).

Out of scope: scanned (image-only) PDFs and OCR; linking to bank accounts or open banking; OFX, QIF and MT940; recording credits as income or refunds (credits are skipped and counted); recurring-transaction detection; storing the uploaded file.

## Capabilities

### New Capabilities
- `statement-import`: the wizard, file reading, detection, mapping, templates, preview and editing, validation, duplicate detection, summary and privacy rules.
- `bank-accounts`: accounts the user's transactions belong to.
- `categorization-rules`: rules and suggestions that assign categories from descriptions.
- `import-history`: a record of imports and undoing one.

### Modified Capabilities
- `expense-tracking`: an expense can record its account, reference number, balance and the import that created it.
- `expense-list`: the list can be filtered by account.

## Impact

- Code: a new `src/lib/statement/` pipeline (readers, detection, mapping, normalising, categorising, duplicates, validation), an `/import` wizard, `/accounts`, `/rules` and `/imports` screens, `DataContext` (accounts, rules, templates, history, `addMany` and `undoImport`), `ExpenseForm` and `Expenses` (account).
- Dependencies (lazy-loaded so the main bundle does not grow): `pdfjs-dist` (PDF text), `read-excel-file` (XLSX), and a reader for legacy XLS (see design: the maintained SheetJS build is only on its own CDN).
- CSP: `worker-src 'self'` for the PDF worker; no new network hosts.
- Data: new localStorage keys for accounts, rules, templates and history; existing keys unchanged. Large imports approach the browser's storage limit (see design).
- Accessibility: a multi-step form, an editable preview table and live status messages must keep WCAG 2.2 AA and work at 390 px.
