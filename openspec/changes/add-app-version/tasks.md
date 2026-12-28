# Tasks

## 1. App version

- [x] 1.1 Build the version label from `package.json` and the commit, with unit tests (`build/version-label.test.js`, `AppVersion.test.jsx`)
- [x] 1.2 Show it in the sidebar and mobile Settings, with Playwright and axe tests (`e2e/version.spec.js`)

## 2. Releases

- [x] 2.1 Publish `X.Y.Z` image tags from `vX.Y.Z` git tags and fail on a mismatch with `package.json`
- [x] 2.2 Add `CHANGELOG.md` and the README release steps

## Workflow follow-up

- Push the first tag `v1.0.0` after merging, then archive with `openspec archive add-app-version`
