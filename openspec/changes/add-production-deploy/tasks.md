# Tasks

## 1. Hosting

- [ ] 1.1 Choose the Docker host with the team, record the choice in design.md, and verify the account can pull from GHCR
- [ ] 1.2 Create the production service from `ghcr.io/<owner>/paisatrack:latest` with HTTPS and HTTP-to-HTTPS redirect, and verify `curl -I http://<url>` returns a redirect and the HTTPS page loads

## 2. Pipeline

- [ ] 2.1 Add the `production` environment with `PRODUCTION_URL` and `DEPLOY_HOOK_URL`, and verify the `deploy` job runs on the next push to main
- [x] 2.2 Replace the fixed wait with polling for the deployed commit, and verify the smoke test runs only after the new version is live
- [ ] 2.3 Document deploy, smoke test and rollback in README.md, and verify a rollback to the previous SHA by following the README

## 3. Integration

- [ ] 3.1 Merge a small change to main and verify it is live and smoke-tested within 10 minutes with no manual steps

## Workflow follow-up

- Archive the change with `openspec archive add-production-deploy` after the first automatic release
- Move PAIS-28 to Done
