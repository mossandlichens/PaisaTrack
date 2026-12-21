# Spec Delta

## ADDED Requirements

### Requirement: Accessible in both themes
The contrast and automated accessibility requirements SHALL hold in the dark theme as well as the light theme.

#### Scenario: Automated check in dark mode
- **WHEN** axe-core scans every screen in the dark theme with sample data
- **THEN** it reports no violations

#### Scenario: Dark mode contrast
- **WHEN** secondary text, control borders and chart colours are shown on dark backgrounds
- **THEN** text has at least 4.5:1 contrast and borders and chart colours at least 3:1
