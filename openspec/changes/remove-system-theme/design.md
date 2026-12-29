## Context

`THEMES` is `['system', 'light', 'dark']`; `resolveTheme` maps "system" to the device setting and `ThemeProvider` listens for device changes. The inline boot script in `index.html` reads the saved value before first paint and treats anything other than `dark` or `light` as "ask the device".

## Decisions

- **Resolve once, then store.** On load, a saved value that is not `light` or `dark` (missing, or "system" from an older version) is resolved from the device once and written back as `light` or `dark`. From then on the saved value is the single source of truth. *Alternative rejected:* keeping an implicit "unchosen, follow the device" state, which would still change colours on its own and leave the control with nothing selected.
- Remove the device-change listener from `ThemeProvider`; keep the media query only for the first resolve.
- The boot script is unchanged: for a missing or "system" value it still uses the device, which matches what the provider then stores, so there is no flash. Its CSP hash stays the same.
- The control stays a two-option radio group (Light, Dark), same markup and focus handling as now, so WCAG 2.2 AA behaviour is unchanged.

## Risks / Trade-offs

- People who liked the automatic day/night switch lose it. This is the requested behaviour; a later change can add it back as an opt-in.
