# Spec Delta

## ADDED Requirements

### Requirement: Served over HTTPS
The production site SHALL be served only over HTTPS with a valid certificate, and plain HTTP requests SHALL redirect to HTTPS.

#### Scenario: HTTP request
- **WHEN** a user opens the production URL with http://
- **THEN** they are redirected to the https:// URL

### Requirement: Automatic deployment
Each image published from main SHALL be deployed to production automatically, without manual steps, once all release gates pass.

#### Scenario: Merge to main
- **WHEN** a pull request is merged to main and every pipeline job passes
- **THEN** the new image is running in production within 10 minutes

### Requirement: Post-deploy smoke test
After each deployment the pipeline SHALL run the smoke tests against the production URL and SHALL fail if any smoke test fails.

#### Scenario: Broken release
- **WHEN** the smoke test cannot add an expense on the live site
- **THEN** the deploy job fails and the team is notified through the failed pipeline
