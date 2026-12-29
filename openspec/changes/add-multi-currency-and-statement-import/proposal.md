# Proposal

## Why

PaisaTrack only understands rupees and every expense is typed in by hand. People who spend abroad or in several currencies cannot track that spending correctly, and retyping a month of bank transactions is the main reason people stop using an expense tracker.

## What Changes

- **Currencies:** each expense has its own currency. The app picks a main currency on first use from the browser's time zone and language (₹ for India, € for Germany), and the user can change it in Settings. Totals, budgets, charts and reports are shown in the main currency.
- **Exchange rates:** when an expense is in another currency, the rate for its date is fetched automatically, saved with the expense, and can be overridden by hand. Offline or unsupported currencies fall back to a manual rate.
- **Statement import:** the user picks a bank statement CSV, maps its columns once, previews the rows with suggested categories and likely duplicates, and confirms before anything is saved. The file stays in the browser.
- The existing PaisaTrack CSV export gains a `currency` column; older exports without it still import.
- **BREAKING:** none for users. Stored expenses without a currency are treated as ₹ (INR) until the user changes the main currency; the data format only gains fields.

Jira: PAIS-31 (currencies), PAIS-32 (statement import).

Out of scope: PDF, OFX/QIF and Excel statements (a later change); GPS location; linking bank accounts; recurring rules; converting old data when the main currency changes (original amounts and rates are kept).

## Capabilities

### New Capabilities
- `currency`: main currency, per-expense currencies, automatic and manual exchange rates, money display.
- `statement-import`: importing a bank statement CSV with column mapping, preview, category suggestions, duplicate detection and confirmation.

### Modified Capabilities
- `expense-tracking`: an expense records its currency, original amount and exchange rate.
- `expense-list`: the list shows the original amount for foreign expenses and the CSV export includes the currency.

## Impact

- Code: `src/lib/format.js` (money formatting), `DataContext` (settings, rates), `ExpenseForm`, `Expenses`, `Dashboard`, `Reports`, `Categories`, a new Settings section and an Import screen.
- External service: Frankfurter exchange rates (https://api.frankfurter.dev), no key. Only the currency pair and date are sent, never amounts or descriptions. Requires `connect-src` in the nginx Content Security Policy.
- Data: new localStorage keys for settings, cached rates and saved column mappings; existing expenses keep working.
- Accessibility: new form fields, a preview table and status messages must keep WCAG 2.2 AA and work at 390 px.
