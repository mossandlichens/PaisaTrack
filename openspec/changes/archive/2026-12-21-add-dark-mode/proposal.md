# Proposal

## Why

Many users track spending in the evening on their phones, and a bright screen is uncomfortable in low light. A dark theme is in the plan for Phase 4 (Jira PAIS-24) and is the last open UI item before release.

## What Changes

- Add a dark colour theme for every screen, including charts, chips, dialogs and the mobile tab bar.
- Follow the device's light or dark setting by default.
- Add a theme control (System, Light, Dark) in the sidebar and on mobile, remembered in the browser.
- Keep WCAG 2.2 AA contrast in both themes.

Out of scope: per-category custom colours for dark mode, scheduled theme switching, a high-contrast theme.

## Capabilities

### New Capabilities
- `appearance`: the colour theme the user sees and how they choose it.

### Modified Capabilities
- `accessibility`: contrast and automated checks apply to the dark theme as well as the light one.

## Impact

- Styling: Tailwind `dark:` variants across components and pages; chart and chip colours get dark equivalents.
- Storage: one new key, `paisatrack.theme`.
- Tests: unit test for theme resolution; Playwright and axe runs in dark mode (extends E2E-11).
- Jira: PAIS-24.
