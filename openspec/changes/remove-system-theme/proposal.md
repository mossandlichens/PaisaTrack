# Proposal

## Why

The theme control has three choices (System, Light, Dark). People expect a plain black-and-white choice, and "System" is easy to mistake for a third colour scheme (Jira PAIS-33).

## What Changes

- The theme control offers **Light** and **Dark** only.
- The first visit still starts from the device's theme (dark on a dark device, light otherwise); the app then keeps that theme until the user changes it.
- The app no longer follows later changes of the device setting while it is open.
- A "system" value saved by an earlier version is replaced on the first load by the device's current theme, so nobody is left without a selected option.
- **BREAKING:** none for data. Someone who had picked System will now see a fixed theme.

Out of scope: any change to the dark theme colours.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `appearance`: the control loses the System option, and the device theme is only the starting point.

## Impact

- Code: `src/lib/theme.js`, `ThemeProvider`, `ThemeSwitch`, their tests, and `e2e/theme.spec.js`. The inline script in `index.html` already handles a missing or unknown value, so its CSP hash does not change.
- Docs: README theme section.
