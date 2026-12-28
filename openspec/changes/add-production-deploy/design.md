# Design

## Context

`.github/workflows/ci.yml` publishes `ghcr.io/<owner>/paisatrack:<sha>` and has a `deploy` job that calls `DEPLOY_HOOK_URL`, waits, then runs `npm run test:smoke` with `BASE_URL=PRODUCTION_URL`. The job is skipped until those values exist.

## Goals / Non-Goals

**Goals:**
- Zero manual steps from merge to live.
- Rollback in under 5 minutes.

**Non-Goals:**
- Blue/green or canary releases.

## Decisions

- **Alternative host:** GitHub Pages, as TaskFlow does (`.github/workflows/pages.yml`): static files at `/PaisaTrack/` with `404.html` as the single page app fallback. Needs no server, but gives no HTTP-to-HTTPS control or response headers (so no CSP header there).
- **Host:** the existing apps server, https://apps.mossandlichens.com, at the `/paisatrack/` sub-path beside `/dosha-quiz/` and `/personality-type-quiz/`. The image is built with `BASE_PATH=/paisatrack/` (Vite `base`, Router `basename`) and its nginx serves the app with or without the prefix, so the server's reverse proxy can route either way.

- **Host: any service that pulls a GHCR image and offers a deploy hook and managed HTTPS.** Candidates: Render (web service from image, deploy hook, free TLS), Railway, Fly.io, AWS Lightsail containers, or a VPS with Caddy. The team picks one in task 1.1; the specs and the pipeline do not depend on the choice.
- **Deploy by hook, not by SSH.** A hook keeps host credentials out of the repository; only the hook URL is a secret. Alternative: SSH + `docker compose pull` — kept as the documented option for a VPS.
- **Smoke tests reuse Playwright `@smoke` tests** so the same check runs locally, in CI and against production.
- **Pin by SHA.** The host deploys the `:<sha>` tag from the hook payload where supported, so rollback is redeploying an earlier SHA.

## Risks / Trade-offs

- [Smoke test runs before the new version is live] → poll the site's build hash (served in `index.html`) until it matches the commit, instead of a fixed wait.
- [Free tiers sleep when idle] → acceptable for v1; note cold starts in README.

## Migration Plan

First deploy is manual from the host's dashboard to confirm settings, then automatic. Rollback: redeploy the previous SHA tag from the host dashboard or by calling the hook with that tag.
