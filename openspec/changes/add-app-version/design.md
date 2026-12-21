## Context

`package.json` holds the release version; CI already passes the commit SHA as `APP_VERSION`.

## Goals / Non-Goals

- Goals: one source of truth for the version, visible in the app, matching image tags.
- Non-goals: automating bumps or changelog writing.

## Decisions

- The label is `v<package.json version> · <7-char commit>`, built into the bundle by Vite `define`; local builds show `dev` instead of a commit.
- A tag `vX.Y.Z` must equal the `package.json` version or the publish job fails, so the image tag and the label never disagree.
- Tag builds push `X.Y.Z` and the commit tag; only `main` builds push `latest` and trigger the deploy job.
- Accessibility: plain text at `text-xs` using theme tokens (sidebar text and muted on surface), no new interactive element; axe checks cover the Settings dialog.

## Risks / Trade-offs

- Forgetting to bump `package.json` before tagging fails the tag build; this is intended and the error names the cause.
