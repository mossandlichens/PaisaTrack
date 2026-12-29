# Tasks

## 1. Theme

- [ ] 1.1 Drop `system` from `THEMES` and `resolveTheme`, resolve a missing or unknown saved value from the device once and store it, and remove the device-change listener; verify unit tests for first visit (light and dark device), a saved "system" value, and a saved light or dark value
- [ ] 1.2 Show only Light and Dark in `ThemeSwitch` with the resolved theme selected; verify the component test and an axe scan of the sidebar and the mobile Settings sheet in both themes
- [ ] 1.3 Update `e2e/theme.spec.js` for two options, the old "system" value and a device that changes while the app is open; verify `npm run test:e2e`

## 2. Delivery

- [ ] 2.1 Update the README theme section and CHANGELOG; verify `npm run lint`, `npm run spec:validate`, `npm test -- --run` and `npm run test:e2e`
