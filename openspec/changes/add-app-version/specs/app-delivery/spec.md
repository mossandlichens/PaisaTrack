# Spec Delta

## ADDED Requirements

### Requirement: Visible app version
The app SHALL show its release version and short commit in the desktop sidebar and in the mobile Settings sheet.

#### Scenario: Desktop sidebar
- **WHEN** a user opens the app on a desktop-width screen
- **THEN** the sidebar shows "Version v1.0.0 · " followed by the build's short commit, or "dev" for a local build

#### Scenario: Mobile settings
- **WHEN** a user opens Settings on a 390 px wide screen
- **THEN** the sheet shows the same version text and has no accessibility violations

### Requirement: Versioned image releases
Pushing a git tag `vX.Y.Z` SHALL publish the image as `X.Y.Z`, and SHALL fail if the tag differs from the version in `package.json`.

#### Scenario: Matching tag
- **WHEN** `v1.0.0` is pushed and `package.json` says 1.0.0
- **THEN** the image `paisatrack:1.0.0` is published

#### Scenario: Mismatched tag
- **WHEN** `v1.1.0` is pushed but `package.json` says 1.0.0
- **THEN** the publish job fails with an error naming the mismatch
