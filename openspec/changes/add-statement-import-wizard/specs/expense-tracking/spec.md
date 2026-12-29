# Spec Delta

## ADDED Requirements

### Requirement: Imported expense details
An expense SHALL be able to record an account, a reference number, an account balance and the import that created it. Expenses without them SHALL behave exactly as before, and the details SHALL survive editing the expense.

#### Scenario: Imported expense
- **WHEN** a transaction with reference "UPI/4412" and balance 1,540.20 is imported into an account
- **THEN** the expense is saved with its account, reference, balance and import

#### Scenario: Hand-added expense
- **WHEN** an expense is added on the form
- **THEN** it has no reference, balance or import and works as before

#### Scenario: Edit keeps details
- **WHEN** the user edits the category of an imported expense
- **THEN** its reference, balance and import are unchanged

#### Scenario: Expense list from the older version
- **GIVEN** expenses saved before these fields existed
- **WHEN** the app opens
- **THEN** they load and display without errors
