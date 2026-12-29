# Spec Delta

## ADDED Requirements

### Requirement: Publish an E2E Dashboard with the app
After each CI run on main the system SHALL build a dashboard of the end-to-end test results and publish it at the folder `e2e` of the GitHub Pages site, next to the app, also when the run failed.

#### Scenario: Passing run
- **WHEN** CI passes on main
- **THEN** the site shows the app at its address and a dashboard at its `e2e` folder for that run

#### Scenario: Failing run
- **WHEN** CI fails on main
- **THEN** the dashboard shows the failing tests and the app stays at the newest commit that passed CI

#### Scenario: Run without results
- **WHEN** a run stopped before its tests had finished
- **THEN** the dashboard says that the run stopped and has no results, and keeps the earlier runs

### Requirement: Dashboard content
The dashboard SHALL show the outcome, test counts and duration of the latest run, an entry for each of the last 20 runs linked to its run on GitHub, and every test grouped by file with its result, browser, time and retries, failures first.

#### Scenario: Counts
- **GIVEN** a run with 20 passed, 1 failed, 1 flaky and 2 skipped tests
- **WHEN** the dashboard is built
- **THEN** it shows 24 tests with those four counts and the outcome Failed

#### Scenario: History limit
- **GIVEN** 25 earlier runs
- **WHEN** a new run is added
- **THEN** only the last 20 runs are kept

#### Scenario: Restarted run
- **WHEN** a run is started again
- **THEN** its new result replaces its earlier one

### Requirement: Dashboard is safe and accessible
The dashboard SHALL show test names as text, SHALL load nothing from the network, SHALL show outcomes with text and symbols as well as colour, SHALL meet WCAG 2.2 AA in light and dark, and SHALL work at 390 px wide without sideways page scrolling.

#### Scenario: Markup in a test name
- **GIVEN** a test named `<img src=x onerror=alert(1)>`
- **WHEN** the dashboard is built
- **THEN** the name is shown as text and nothing runs

#### Scenario: Automated check
- **WHEN** axe-core scans the dashboard in light and dark mode
- **THEN** it reports no violations
