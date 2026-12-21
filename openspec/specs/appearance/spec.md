# appearance Specification

## Purpose

Controls whether PaisaTrack is shown in a light or dark colour theme and how the user chooses between them.

## Requirements

### Requirement: Follow the device theme by default
The system SHALL use the dark theme when the device prefers a dark colour scheme and the light theme otherwise, until the user picks a theme.

#### Scenario: Device in dark mode
- **GIVEN** the user has not chosen a theme
- **WHEN** the app loads on a device set to dark mode
- **THEN** every screen is shown in the dark theme

#### Scenario: Device changes while open
- **GIVEN** the theme is System
- **WHEN** the device switches from light to dark
- **THEN** the app switches to the dark theme without a reload

### Requirement: Choose a theme
The system SHALL offer a theme control with the options System, Light and Dark on desktop and mobile, and SHALL apply the choice immediately.

#### Scenario: Picking Dark
- **WHEN** the user chooses Dark
- **THEN** the app switches to the dark theme and the control shows Dark as selected

### Requirement: Remember the theme
The system SHALL remember the chosen theme in the browser and apply it on the next visit before the first paint, without a flash of the other theme.

#### Scenario: Return visit
- **GIVEN** the user chose Dark
- **WHEN** they reload the page
- **THEN** the page is dark from the first frame

### Requirement: Complete dark theme
In the dark theme every screen, chart, category chip, dialog, form field and the mobile tab bar SHALL use dark theme colours, with category colours kept recognisable.

#### Scenario: Dashboard in dark mode
- **WHEN** the dashboard is shown in the dark theme
- **THEN** cards, both charts and the budget alert use dark backgrounds and each category keeps its colour identity
