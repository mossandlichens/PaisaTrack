# Proposal

## Why

PaisaTrack only understands rupees. People who spend abroad or in several currencies cannot track that spending correctly,.

## What Changes

- **Currencies:** each expense has its own currency. The app picks a main currency on first use from the browser's time zone and language (₹ for India, € for Germany), and the user can change it in Settings. Totals, budgets, charts and reports are shown in the main currency.
- **Exchange rates:** when an expense is in another currency, the rate for its date is fetched automatically, saved with the expense, and can be overridden by hand. Offline or unsupported currencies fall back to a manual rate.
- The existing PaisaTrack CSV export gains a `currency` column; older exports without it still import.
- **BREAKING:** none for users. Stored expenses without a currency are treated as ₹ (INR) until the user changes the main currency; the data format only gains fields.

Jira: PAIS-31. Importing bank statements is a separate change, `add-statement-import-wizard` (PAIS-32).

Out of scope: importing bank statements (its own change); GPS location; recurring rules; converting old data when the main currency changes (original amounts and rates are kept).

## Capabilities

### New Capabilities
- `currency`: main currency, per-expense currencies, automatic and manual exchange rates, money display.

### Modified Capabilities
- `expense-tracking`: an expense records its currency, original amount and exchange rate.
- `expense-list`: the list shows the original amount for foreign expenses and the CSV export includes the currency.

## Impact

- Code: `src/lib/format.js` (money formatting), `DataContext` (settings, rates), `ExpenseForm`, `Expenses`, `Dashboard`, `Reports`, `Categories`, and a currency picker in Settings.
- External service: Frankfurter exchange rates (https://api.frankfurter.dev), no key. Only the currency pair and date are sent, never amounts or descriptions. Requires `connect-src` in the nginx Content Security Policy.
- Data: new localStorage keys for settings and cached rates; existing expenses keep working.
- Accessibility: new form fields, a preview table and status messages must keep WCAG 2.2 AA and work at 390 px.
