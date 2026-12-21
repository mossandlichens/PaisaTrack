# Changelog

All notable changes to PaisaTrack. Format: [Keep a Changelog](https://keepachangelog.com), versioning: [SemVer](https://semver.org).

## [Unreleased]

### Added

- The running version (for example `v1.0.0 · 425ec32`) shows in the sidebar and in mobile Settings (PAIS-28).
- Release tags: pushing `vX.Y.Z` publishes the image as `ghcr.io/mossandlichens/paisatrack:X.Y.Z`.
- App and image can be built for a sub-path; served at `/paisatrack/` on apps.mossandlichens.com (PAIS-28).

## [1.0.0] - 2026-12-21

### Added

- Expense tracking: add, edit, delete and filter expenses by category, month and payment method (₹).
- Category budgets with progress on the dashboard.
- Dashboard with monthly totals and charts, and a monthly report.
- Dark mode with a system default and a manual switch.
- WCAG 2.2 AA accessibility, works from 320 px wide; Docker image with nginx and a CI pipeline (tests, E2E, image scan, publish).
