# Spec Delta

## MODIFIED Requirements

### Requirement: Export the list as CSV
The system SHALL download the currently filtered expenses as a CSV file with the header date,amount,currency,rate,category,payment,note, where amount is in the expense's own currency and rate is empty for expenses in the main currency.

#### Scenario: Export
- **WHEN** the user selects Export CSV
- **THEN** a file paisatrack-expenses.csv is downloaded containing the filtered rows

#### Scenario: Foreign expense in the export
- **GIVEN** an expense of $25.00 saved with rate 84.00
- **WHEN** the list is exported
- **THEN** its row has amount 25, currency USD and rate 84

#### Scenario: Older exports still import
- **WHEN** a CSV with the header date,amount,category,payment,note is imported
- **THEN** its rows are imported in the main currency, as before
