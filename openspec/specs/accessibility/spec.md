# accessibility Specification

## Purpose

Makes PaisaTrack usable by everyone, including keyboard, screen reader and low-vision users, by meeting WCAG 2.2 level AA on every screen.

## Requirements

### Requirement: WCAG 2.2 AA conformance
Every screen SHALL have no WCAG 2.0, 2.1 or 2.2 level A or AA violations detectable by automated checking.

#### Scenario: Automated check
- **WHEN** axe-core scans /, /expenses, /expenses/new, /categories and /reports with sample data
- **THEN** it reports no violations

### Requirement: Colour contrast
Text SHALL have at least 4.5:1 contrast with its background, and form control borders, chart colours and progress bars SHALL have at least 3:1 against adjacent colours.

#### Scenario: Secondary text
- **WHEN** grey secondary text is shown on white
- **THEN** its contrast is at least 4.5:1

### Requirement: Visible focus and skip link
Every interactive element SHALL show a visible focus indicator, and the first Tab stop on each page SHALL be a "Skip to main content" link that moves focus to the main region.

#### Scenario: Skip link
- **WHEN** a keyboard user presses Tab on page load and then Enter
- **THEN** focus moves to the main content

### Requirement: Names, labels and page titles
Every form field SHALL have a visible label, every icon-only control SHALL have an accessible name, and each route SHALL set a page title of the form "<Page> · PaisaTrack".

#### Scenario: Icon button
- **WHEN** a screen reader reaches the delete button on the "Lunch" row
- **THEN** it is announced as "Delete Lunch"

#### Scenario: Page title
- **WHEN** the user opens /expenses
- **THEN** the document title is "Expenses · PaisaTrack"

### Requirement: Charts have text alternatives
Each chart SHALL expose a text description containing the values it shows, and SHALL NOT convey information by colour alone.

#### Scenario: Donut chart
- **WHEN** a screen reader reaches the category chart
- **THEN** it reads every category with its amount and share

### Requirement: Touch targets and reflow
Interactive targets SHALL be at least 44 by 44 CSS pixels, and every screen SHALL work at 390 px width without horizontal page scrolling, with wide tables scrolling inside a keyboard-focusable region.

#### Scenario: Phone width
- **WHEN** the app is shown at 390 by 844 px
- **THEN** the page does not scroll horizontally and the bottom tab bar is shown

### Requirement: Status messages are announced
Budget alerts, CSV import results and category save confirmations SHALL be announced to assistive technology without moving focus.

#### Scenario: Import result
- **WHEN** a CSV import finishes
- **THEN** the result message is announced as a status

### Requirement: Accessible in both themes
The contrast and automated accessibility requirements SHALL hold in the dark theme as well as the light theme.

#### Scenario: Automated check in dark mode
- **WHEN** axe-core scans every screen in the dark theme with sample data
- **THEN** it reports no violations

#### Scenario: Dark mode contrast
- **WHEN** secondary text, control borders and chart colours are shown on dark backgrounds
- **THEN** text has at least 4.5:1 contrast and borders and chart colours at least 3:1
