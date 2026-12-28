# Proposal

## Why

Once PaisaTrack is hosted, people and the team need to know which release is running, and the image needs release versions to deploy and roll back to (Jira PAIS-28).

## What Changes

- Show the running version (`v1.0.0 · 425ec32`) in the desktop sidebar and the mobile Settings sheet.
- Publish an image tagged with the release version when a `vX.Y.Z` git tag is pushed.
- Keep a `CHANGELOG.md` and document the release steps in the README.

Out of scope: automatic version bumps, release notes in the app, a version API endpoint.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `app-delivery`: adds a visible app version and versioned image releases.

## Impact

- UI: one line of text in `Layout` and `SettingsSheet`.
- Build: Vite injects the label from `package.json` and the build's commit.
- CI: tag trigger and image tags; deploy still runs only for `main`.
- Docs: CHANGELOG.md and README release section.
