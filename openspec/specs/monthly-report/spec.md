# monthly-report Specification

## Purpose

Compares each category's budget with actual spending for a chosen month and lets the user move data in and out as CSV.

## Requirements

### Requirement: Report summary
The system SHALL show for the selected month the total spent, the total budget, how far under or over budget the user is, and which categories have used up their budget.

#### Scenario: Under budget
- **GIVEN** the sample month
- **WHEN** the user opens /reports
- **THEN** the cards show ₹38,950 spent, ₹45,000 budget, "Under budget by ₹6,050" and 1 category used up (Rent)

#### Scenario: Over budget
- **WHEN** spending exceeds the total budget by ₹2,000
- **THEN** the card reads "Over budget by ₹2,000" in the error colour

### Requirement: Budget versus actual chart
The system SHALL show, per category, the budget and the amount spent on a shared scale, with a text alternative listing each category's spent and budget amounts.

#### Scenario: Chart text alternative
- **WHEN** the report shows the sample month
- **THEN** the chart's accessible name includes "Rent ₹15,000 of ₹15,000"

### Requirement: Category breakdown table
The system SHALL show a table with Category, Budget, Spent, Remaining and Used for every category, and a totals row.

#### Scenario: Totals row
- **GIVEN** the sample month
- **WHEN** the user views the breakdown
- **THEN** the Total row shows ₹45,000, ₹38,950, ₹6,050 and 87%

### Requirement: Export a month as CSV
The system SHALL download the selected month's expenses, oldest first, as paisatrack-YYYY-MM.csv with the header date,amount,category,payment,note, quoting values that contain commas, quotes or line breaks.

#### Scenario: Export December
- **WHEN** the user selects Export CSV for December 2026
- **THEN** paisatrack-2026-12.csv is downloaded

### Requirement: Import expenses from CSV
The system SHALL import rows from a CSV in the export format, add each valid row as a new expense and report how many rows were imported and which were skipped and why.

#### Scenario: Round trip
- **GIVEN** an exported month of 14 expenses
- **WHEN** the user clears their data and imports the file
- **THEN** "Imported 14 expenses." is shown and the totals match the export

#### Scenario: Invalid rows
- **WHEN** a file has a row with an invalid date, a row with amount 0 and a row with an unknown category
- **THEN** those rows are skipped with the reasons "Invalid date", "Amount must be more than 0" and "Unknown category"

#### Scenario: Wrong file
- **WHEN** the file has no date, amount or category column
- **THEN** nothing is imported and the missing columns are reported
