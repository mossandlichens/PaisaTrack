# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Follow the device theme by default`
- TO: `### Requirement: Start from the device theme`

## MODIFIED Requirements

### Requirement: Start from the device theme
The system SHALL start in the dark theme when the device prefers a dark colour scheme and in the light theme otherwise, and SHALL then keep that theme until the user chooses another one.

#### Scenario: Device in dark mode
- **GIVEN** the user has not chosen a theme
- **WHEN** the app loads on a device set to dark mode
- **THEN** every screen is shown in the dark theme and Dark is shown as selected

#### Scenario: Theme saved by an earlier version
- **GIVEN** the browser holds the theme value "system" from an earlier version
- **WHEN** the app loads on a device set to light mode
- **THEN** the light theme is shown, Light is selected, and later loads keep Light

#### Scenario: Device changes while open
- **GIVEN** the app is open in the light theme
- **WHEN** the device switches from light to dark
- **THEN** the app stays in the light theme

### Requirement: Choose a theme
The system SHALL offer a theme control with the options Light and Dark on desktop and mobile, and SHALL apply the choice immediately.

#### Scenario: Picking Dark
- **WHEN** the user chooses Dark
- **THEN** the app switches to the dark theme and the control shows Dark as selected

#### Scenario: Only two options
- **WHEN** the theme control is shown
- **THEN** it offers exactly Light and Dark, one of which is always selected
