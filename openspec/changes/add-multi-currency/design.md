## Context

All money is a bare number in rupees: `formatINR` has 43 call sites, `validation.js` words errors as "more than ₹0", `DEFAULT_CATEGORIES` carries rupee budgets, and the data lives in localStorage. CSV export/import exists (`src/lib/csv.js`) and the nginx CSP allows only `connect-src 'self'`. See proposal.md for the motivation.

## Goals / Non-Goals

- Goals: correct money for any currency in the browser's region; no new backend.
- Non-goals: importing statements (see `add-statement-import-wizard`), bank connections, server-side storage, live GPS.

## Decisions

- **"Detect location" = browser time zone, then language region.** `Intl.DateTimeFormat().resolvedOptions().timeZone` maps to a country through a small built-in table (`Europe/Berlin` → DE → EUR); if the zone is not in the table (for example UTC), `navigator.languages` gives a region (`en-US` → US → USD). The time zone comes first because it says where the device is, while the language only says what the person reads: many people in Germany use an English browser. A static country→currency table covers the currencies the rate service supports. *Alternative rejected:* the Geolocation API. It needs a permission prompt, can be denied, and turns coordinates into a country only through a third-party reverse-geocoding service, which would send the user's position off the device for the sake of choosing a currency. The locale and time zone are free, instant, work offline and answer the same question. The user's choice in Settings always wins.
- **Money model.** An expense keeps `amount` and `currency` (original) plus `rate` and `rateBase`: the units of main currency per 1 unit of `currency` at save time, and which main currency that was. Rupee expenses saved earlier are read as `currency: INR`. A single `useMoney()` hook formats and converts; `formatINR` becomes a wrapper over `formatMoney(amount, currency)` and call sites move to the hook, so no screen formats money itself.
- **Changing the main currency** never rewrites saved data. Expenses whose `rateBase` differs from the new main currency get their rate looked up for their date (one time-series request per currency pair), cached, and shown as "Converting…" until it arrives; totals show an "estimate" label while any rate is missing.
- **Exchange rates: Frankfurter** (`https://api.frankfurter.dev`, v2, no key, rates by date, a currency list at `/v2/currencies`). *Alternatives:* a paid or keyed API (needs a secret in a static site), the ECB feed directly (XML, no CORS guarantees). Rates are cached in localStorage by `base|quote|date`; the supported-currency list is cached for 7 days; currencies not on the list use manual rates. Weekend and holiday dates use whatever rate the service returns for the nearest earlier day; the form shows the rate's date.
- **The success response shape and the weekend behaviour of the v2 API were not confirmed while writing this design** (the docs page shows the endpoints but only the error body). Task 1.1 checks them against the live API and records a fixture before any client code is written.
- **CSP:** nginx adds `https://api.frankfurter.dev` to `connect-src` in both header blocks and `csp.test.js` is updated. The GitHub Pages site has no header-based CSP, so nothing changes there.
- **Privacy:** requests contain only `base`, `quotes` and dates. A unit test asserts the request URL contains no amount or note.
- **Budgets and sample data.** Default budgets and the sample data are rupee-only, so they are seeded only when the main currency is ₹, and loading the sample switches the main currency to ₹ (see the spec).
- **Accessibility.** Native `select` and `input` elements with visible labels; the converted amount and the "estimate" note are text (not colour alone) and the note is a `role="status"` region.

## Risks / Trade-offs

- A rate service outage or an unsupported currency blocks automatic rates; mitigated by the editable rate and cached rates.
- A detected currency can be wrong (a traveller, a VPN); mitigated by a visible Settings control and a one-time notice on first use naming the chosen currency.
- Budgets are not converted when the main currency changes (they keep their numbers); the Categories screen shows the currency next to the budget field.
- `localStorage` limits (about 5 MB) cap the amount of cached rates and history; rates older than the oldest expense are dropped.

## Migration Plan

No data migration: new fields are optional and read with defaults (`currency: INR`). Existing exports still import. Rolling back leaves the extra fields unread and harmless.
