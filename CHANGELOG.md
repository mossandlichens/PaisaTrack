# Changelog

All notable changes to PaisaTrack. Format: [Keep a Changelog](https://keepachangelog.com), versioning: [SemVer](https://semver.org).

## [Unreleased]

### Added

- Statement import wizard for CSV files: upload, choose automatic or manual column mapping, validate and preview, confirm, and see a summary. Files are read in the browser and are never uploaded (PAIS-32).
- Bank accounts (last four digits only), categorisation rules and saved import templates (PAIS-34, PAIS-35).
- Import history with undo for a whole import (PAIS-36).
- Expenses can be filtered by account and show an Imported mark; CSV export is protected against spreadsheet formulas.
- Multiple currencies with automatic detection (PAIS-31) and an E2E dashboard published at `/e2e/` (PAIS-38).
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
