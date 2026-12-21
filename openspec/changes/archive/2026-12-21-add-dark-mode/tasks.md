# Tasks

## 1. Theme foundation

- [x] 1.1 Add `useTheme` (System/Light/Dark, stored in `paisatrack.theme`, listens to `prefers-color-scheme`) and verify its unit tests cover default, choice, persistence and device change
- [x] 1.2 Add the inline boot script to `index.html`, add its hash to the CSP in `nginx.conf`, and verify a unit test recomputes the hash and E2E shows no flash on reload in dark mode
- [x] 1.3 Add dark tokens to `tailwind.config.js` and dark category colours to `CATEGORY_COLORS`, and verify a unit test checks every pair meets 4.5:1 (text) or 3:1 (graphics)

## 2. Theme control

- [x] 2.1 Add the System/Light/Dark radio group to the sidebar and a mobile settings sheet, and verify a Playwright test switches themes on desktop and mobile
- [x] 2.2 Document the theme control in README.md and verify the steps match the app

## 3. Dark styling per screen

- [x] 3.1 Layout, cards, form fields, dialog and mobile tab bar in dark mode; verify with a Playwright screenshot pass and axe in dark mode
- [x] 3.2 Dashboard charts, alert and budget bars in dark mode; verify axe passes and chart colours keep 3:1
- [x] 3.3 Expenses, Add/Edit expense, Categories and Reports in dark mode; verify axe passes on each and E2E-11 covers dark mode

## 4. Integration

- [x] 4.1 Run lint, unit, full E2E and axe in both themes in CI, and verify the pipeline is green on the pull request

## Workflow follow-up

- Archive the change with `openspec archive add-dark-mode` after release
- Move PAIS-24 to Done
