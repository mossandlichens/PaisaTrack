# Spec Delta

## ADDED Requirements

### Requirement: Filter by account
The expense list SHALL let the user filter by account, and totals, search and paging SHALL follow the filter.

#### Scenario: One account
- **GIVEN** expenses in two accounts
- **WHEN** the user selects one account
- **THEN** only its expenses and their total are shown

#### Scenario: Clear
- **WHEN** the user selects "All accounts"
- **THEN** all expenses are shown

### Requirement: Mark imported expenses
An expense that came from an import SHALL be marked "Imported" in the list with the date of the import, and the user SHALL be able to find the import in the history from it.

#### Scenario: Marked
- **WHEN** the list shows an imported expense
- **THEN** it says "Imported" in text, not by colour alone
