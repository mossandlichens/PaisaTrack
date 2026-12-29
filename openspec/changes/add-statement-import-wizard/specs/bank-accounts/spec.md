# Spec Delta

## ADDED Requirements

### Requirement: Manage bank accounts
The user SHALL be able to create, rename and delete accounts. An account has a name, a currency and optionally the last four digits of its number. The system SHALL never ask for or store a full account number.

#### Scenario: Create
- **WHEN** the user adds an account named "Salary account" in EUR with last digits 4417
- **THEN** it appears in the list of accounts

#### Scenario: Only four digits
- **WHEN** the user types more than four digits in the account number field
- **THEN** the field accepts four and a message says only the last four digits are kept

#### Scenario: Name required
- **WHEN** the user saves an account without a name
- **THEN** it is not saved and the message says "Enter an account name"

#### Scenario: Delete an account with expenses
- **GIVEN** an account with 20 expenses
- **WHEN** the user deletes it and confirms
- **THEN** the expenses stay, with no account, and the confirmation said so

### Requirement: Assign an account to an expense
The add and edit expense form SHALL offer an optional Account field, and the expense list SHALL show the account when there is one.

#### Scenario: Choose on the form
- **WHEN** the user saves an expense with the account "Salary account"
- **THEN** the list shows that account on it

#### Scenario: No accounts
- **GIVEN** the user has no accounts
- **WHEN** the form opens
- **THEN** it has no Account field and works as before

### Requirement: Accessible accounts screen
The accounts screen SHALL meet WCAG 2.2 AA and work at 390 px wide.

#### Scenario: Automated check
- **WHEN** axe-core scans the accounts screen in light and dark mode
- **THEN** it reports no violations
