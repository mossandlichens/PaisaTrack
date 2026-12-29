# Proposal

## Why

PaisaTrack's choices (category, payment method, currency, month, sort) use the browser's plain select, which looks different in every browser, cannot show a symbol or a check mark, and does not match the rest of the design. TaskFlow, the sibling app, uses a styled dropdown on Base UI and reads as one polished product. PaisaTrack should look and behave the same way.

## What Changes

- A reusable styled dropdown (trigger button, popup list, check mark on the chosen item, optional group labels and icons) replaces the plain selects in the add and edit form (category, payment, currency), the expense list filters and sort, the report month, and the currency picker in the sidebar and in Settings.
- It is built the way TaskFlow builds it: Base UI primitives with shadcn-style wrappers and lucide icons, styled with PaisaTrack's existing colour tokens so light and dark mode and the brand colours stay.
- Behaviour users keep: labels, required and error states, the value in form submission, and the remaining-budget and exchange-rate hints.
- Behaviour users gain: type-to-find an item, a check mark on the current choice, a scrollable list for long lists (32 currencies), and the same look in every browser.
- Native `select` stays available as a documented fallback component for any place the dropdown does not fit.

Jira: PAIS-37.

Out of scope until confirmed by the product owner: dropdown menus for theme and currency, toast messages, dialogs and tooltips. A phone-specific native picker is also not included; the dropdown is used at every width.

## Capabilities

### New Capabilities
- `dropdown-select`: the styled dropdown and where it is used.

### Modified Capabilities
- none (the behaviour of each form and filter stays as specified; only the control changes)

## Impact

- Code: new `src/components/ui/select.jsx` (and a small `cn` helper), changes in `ExpenseForm`, `Expenses`, `MonthSelect`, `CurrencySelect` and their tests and E2E selectors.
- Dependencies: `@base-ui/react` (MIT, supports React 18), `lucide-react` (icons), `cn` (class merging). TaskFlow pins the same libraries.
- E2E: tests that call `selectOption` on a native select must open the dropdown and click an item; a shared helper keeps this in one place.
- Bundle: the dropdown adds code to the main bundle; the size is measured and recorded.
