# PaisaTrack – notes for coding agents

- Behaviour is specified in `openspec/specs/`. Read the relevant capability before changing behaviour.
- New features and behaviour changes start as an OpenSpec change (`/openspec-propose`), reviewed before code is written. Bug fixes that match the specs need no change.
- Project rules for proposals, specs, design and tasks are in `openspec/config.yaml`.
- Every user-facing change must keep WCAG 2.2 AA and work at 390 px width; follow the design canvas linked in README.md.
- Before finishing: `npm run lint`, `npm run spec:validate`, `npm test -- --run`, `npm run test:e2e`.
- Reference the Jira issue (PAIS-n) in commit messages.
