# Spec Delta

## ADDED Requirements

### Requirement: Expense currency
An expense SHALL record its currency, the amount in that currency, and, when the currency differs from the main currency, the exchange rate used. Expenses saved before currencies existed SHALL be treated as Indian rupee.

#### Scenario: Add a foreign expense
- **WHEN** the user adds an expense of 25.00 in US dollars with a rate of 84.00 into a rupee-based app
- **THEN** it is saved with currency USD, amount 25.00 and rate 84.00

#### Scenario: Older data
- **GIVEN** expenses saved before this change
- **WHEN** the app opens
- **THEN** they appear as rupee amounts and the totals are unchanged

#### Scenario: Currency field is accessible
- **WHEN** axe-core scans the add-expense form with a foreign currency chosen
- **THEN** it reports no violations and the rate and converted amount have visible labels
