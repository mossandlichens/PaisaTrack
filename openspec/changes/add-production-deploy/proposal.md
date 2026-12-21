# Proposal

## Why

The pipeline already builds, tests, scans and publishes the image, but nothing runs it for users yet. Phase 4 of the plan (Jira PAIS-28) needs PaisaTrack live behind HTTPS, deployed automatically and checked after every release.

## What Changes

- Run the published image on a Docker host behind HTTPS on a public URL.
- Deploy automatically after `build-and-push` succeeds on `main`.
- Smoke-test the live site after each deploy and fail the pipeline if it breaks.
- Document how to roll back to a previous image.

Out of scope: a custom domain purchase, a backend or user accounts (v2), multiple regions.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `app-delivery`: adds automatic deployment, HTTPS and post-deploy smoke testing.

## Impact

- CI: the existing `deploy` job in `.github/workflows/ci.yml` becomes active once `PRODUCTION_URL` and `DEPLOY_HOOK_URL` are set in a `production` environment.
- Hosting: a new account on the chosen Docker host.
- Docs: README deploy and rollback section.
- Jira: PAIS-28.
