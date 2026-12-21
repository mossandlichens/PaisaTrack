# expense-list Specification

## Purpose

Shows all expenses in a table the user can search, filter, sort, page through and export, so they can find and review spending quickly.

## Requirements

### Requirement: Expense table
The system SHALL list expenses at /expenses in a table with columns Date, Note, Category, Payment, Amount and Actions, with an edit link and a delete button on each row.

#### Scenario: Rows show expense details
- **WHEN** the user opens /expenses with saved expenses
- **THEN** each row shows the short date (for example "21 Dec"), note, category chip, payment method and amount in ₹

### Requirement: Search by note
The system SHALL filter the list to expenses whose note contains the search text, ignoring letter case.

#### Scenario: Partial match
- **GIVEN** expenses "Tea", "Jacket" and "Dinner"
- **WHEN** the user searches "din"
- **THEN** only "Dinner" is listed

### Requirement: Filter by category and date range
The system SHALL filter the list by one category and by an inclusive from/to date range, and SHALL combine all active filters.

#### Scenario: Category and start date
- **GIVEN** Food expenses on day 5 and day 7 and a Shopping expense on day 6
- **WHEN** the user filters by Food from day 6
- **THEN** only the day 7 Food expense is listed

### Requirement: Sort the list
The system SHALL sort by newest first (default), oldest first, amount high to low or amount low to high.

#### Scenario: Amount high to low
- **GIVEN** Food expenses "Tea" ₹120 and "Dinner" ₹640
- **WHEN** the user sorts by Amount: high to low
- **THEN** "Dinner" is listed before "Tea"

### Requirement: Totals follow the filters
The system SHALL show how many expenses match out of the total and the sum of the matching amounts.

#### Scenario: Filtered summary
- **WHEN** 2 of 34 expenses match and they total ₹760
- **THEN** the header reads "2 of 34 expenses · Total ₹760"

### Requirement: Pagination
The system SHALL show 8 expenses per page with Previous, numbered and Next controls, mark the current page for assistive technology and return to page 1 when filters or sorting change.

#### Scenario: Second page
- **GIVEN** 34 expenses
- **WHEN** the user selects page 2
- **THEN** "Showing 9–16 of 34" is shown

### Requirement: Export the list as CSV
The system SHALL download the currently filtered expenses as a CSV file with the header date,amount,category,payment,note.

#### Scenario: Export
- **WHEN** the user selects Export CSV
- **THEN** a file paisatrack-expenses.csv is downloaded containing the filtered rows

### Requirement: Empty and no-match states
The system SHALL explain when there are no expenses at all and when filters match nothing.

#### Scenario: No matches
- **WHEN** the filters match no expenses
- **THEN** "No matching expenses" is shown
