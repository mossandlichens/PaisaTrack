# Design

## Context

Colours live in `tailwind.config.js` tokens and a few inline style values (category colours, chart fills). Category chips use a soft background and dark text from `CATEGORY_COLORS`. Charts are Recharts with fills set in `Charts.jsx`.

## Goals / Non-Goals

**Goals:**
- One switch point for the theme (`class="dark"` on `<html>`), so components only add `dark:` variants.
- No flash of the wrong theme on load.

**Non-Goals:**
- Changing the light theme's look.

## Decisions

- **Class strategy over media-only.** Tailwind `darkMode: 'class'` (already set) lets the user override the device. Alternative: `media` strategy — rejected because it cannot be overridden.
- **Inline boot script in `index.html`.** Reads `paisatrack.theme` and `prefers-color-scheme` and sets the class before React loads, avoiding a flash. The CSP must allow it: use a hash (`'sha256-…'`) in `script-src` rather than `'unsafe-inline'`.
- **Dark palette per category.** Extend `CATEGORY_COLORS` with `darkValue`, `darkSoft` and `darkText`, each checked at 3:1 (graphics) and 4.5:1 (chip text) against the dark card colour. Alternative: reuse light colours — rejected because Navy fails 3:1 on dark backgrounds.
- **Theme control as a radio group** (System, Light, Dark) so screen readers announce the current choice; placed in the sidebar footer and in a mobile settings sheet.

## Risks / Trade-offs

- [Missed `dark:` variants leave light patches] → Playwright screenshot pass of every screen in dark mode, plus axe colour-contrast in dark mode in CI.
- [CSP hash drifts when the boot script changes] → unit test that recomputes the hash from `index.html` and compares it with `nginx.conf`.

## Migration Plan

No data migration. Users without a stored choice get System. Rollback: redeploy the previous image; the stored key is ignored by older versions.
