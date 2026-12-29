## 1. Check the constraints first

- [ ] 1.1 Install `@base-ui/react`, `lucide-react` and `cn`; build and run a throwaway page with one Select behind the production nginx CSP; verify the popup positions correctly or record the CSP change needed
- [ ] 1.2 Record the production bundle size before and after; verify the increase is noted in the pull request

## 2. The component

- [ ] 2.1 Port TaskFlow's select wrappers to `src/components/ui/select.jsx` using PaisaTrack tokens, with a sidebar variant; verify with a unit test for open, choose, check mark and close
- [ ] 2.2 Add the `Dropdown` adapter (label, options, groups, placeholder, name, invalid, describedBy); verify with unit tests for form value, error state and label click
- [ ] 2.3 Verify keyboard use with unit tests for Down, Home, End, type-ahead and Escape

## 3. Replace the controls

- [ ] 3.1 Replace category and payment on the add and edit form, keeping validation and focus on error; verify with the existing form tests and a Playwright test
- [ ] 3.2 Replace currency on the form, keeping the rate field and hints; verify with the currency Playwright tests
- [ ] 3.3 Replace the category filter and sort on the expense list; verify with the list Playwright tests
- [ ] 3.4 Replace the month on Reports; verify with the reports Playwright test
- [ ] 3.5 Replace the currency picker in the sidebar and in Settings; verify with the currency and mobile Settings Playwright tests

## 4. Tests and checks

- [ ] 4.1 Add the `chooseOption` Playwright helper and migrate every `selectOption` call; verify the full E2E run passes
- [ ] 4.2 Run axe on the form, list, reports, sidebar and Settings with the dropdown open and closed, in light and dark at 390 px; verify no violations
- [ ] 4.3 Check by hand at 390 px and 320 px that the long currency list fits and scrolls, and the focus ring is visible on both themes

## 5. Delivery

- [ ] 5.1 Update the README (UI components), CHANGELOG, in-app version and the design canvas notes
- [ ] 5.2 Move PAIS-37 to Done and archive with `openspec archive add-styled-dropdowns` after release
