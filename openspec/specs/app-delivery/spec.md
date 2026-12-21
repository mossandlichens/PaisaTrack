# app-delivery Specification

## Purpose

Defines how PaisaTrack is packaged, served and released so every environment runs the same tested image securely.

## Requirements

### Requirement: Deep links and refresh work
The served app SHALL return the application for any client-side route, so opening or refreshing a URL such as /expenses works.

#### Scenario: Refresh on a route
- **WHEN** a user opens /expenses directly and refreshes
- **THEN** the response status is 200 and the Expenses page is shown

### Requirement: Security headers
Every HTML response SHALL include a Content Security Policy that allows resources only from the app's own origin (plus inline styles and data: images), and SHALL set X-Content-Type-Options nosniff, X-Frame-Options DENY and a strict-origin-when-cross-origin referrer policy.

#### Scenario: Headers on a page
- **WHEN** a client requests /expenses
- **THEN** the response includes Content-Security-Policy with default-src 'self' and frame-ancestors 'none'

### Requirement: No third-party requests
The app SHALL load fonts, scripts and styles only from its own origin.

#### Scenario: Offline-safe fonts
- **WHEN** the app loads with all external hosts blocked
- **THEN** it renders with its own fonts and no console errors

### Requirement: Caching
Hashed build assets SHALL be cacheable for one year as immutable, and the HTML entry point SHALL be served with no-cache.

#### Scenario: Asset caching
- **WHEN** a client requests a file under /assets/
- **THEN** the response has Cache-Control "public, immutable"

### Requirement: Release gates
A change SHALL reach production only after lint, unit tests, the full E2E and accessibility suite against the container image, and a vulnerability scan with no fixable critical or high findings have passed.

#### Scenario: Failing E2E test
- **WHEN** an E2E test fails on a pull request
- **THEN** the pipeline fails and no image is published or deployed

### Requirement: Versioned images and rollback
Each release from main SHALL publish an image tagged with the commit SHA and latest, and a release SHALL be reversible by redeploying a previous SHA tag.

#### Scenario: Rollback
- **WHEN** a release is faulty
- **THEN** redeploying the previous SHA-tagged image restores the earlier version
