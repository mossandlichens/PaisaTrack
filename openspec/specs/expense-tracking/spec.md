# expense-tracking Specification

## Purpose

Lets a user record what they spent, change it and remove it, with every expense kept in the browser between visits.

## Requirements

### Requirement: Add an expense
The system SHALL let the user add an expense with an amount in ₹, a category, a date, a payment method and an optional note, and SHALL show it in the expense list after saving.

#### Scenario: Valid expense is saved
- **GIVEN** the Add expense form at /expenses/new
- **WHEN** the user enters amount 250, chooses Food, keeps today's date, enters note "Lunch" and selects Save expense
- **THEN** the user is taken to /expenses
- **AND** a row "Lunch" with ₹250 is listed

#### Scenario: Default values
- **WHEN** the user opens the Add expense form
- **THEN** the date is today and the payment method is UPI

### Requirement: Payment methods
The system SHALL offer exactly these payment methods: UPI, Cash, Credit card, Debit card, Net banking.

#### Scenario: Choosing a payment method
- **WHEN** the user opens the Payment field
- **THEN** the options are UPI, Cash, Credit card, Debit card and Net banking

### Requirement: Validate expenses before saving
The system SHALL reject an expense whose amount is empty, not a number or not more than ₹0, that has no category, or whose date is not a real calendar date, and SHALL save nothing.

#### Scenario: Empty form
- **WHEN** the user selects Save expense without entering anything
- **THEN** "Enter an amount more than ₹0" and "Choose a category" are shown
- **AND** no expense is stored

#### Scenario: Amount with Indian grouping
- **WHEN** the user enters "1,200" as the amount with a valid category and date
- **THEN** the expense is saved with amount ₹1,200

### Requirement: Accessible validation errors
The system SHALL show each error next to its field, mark the field invalid for assistive technology and move focus to the first invalid field.

#### Scenario: Focus moves to the first error
- **WHEN** the user submits with an invalid amount and no category
- **THEN** the Amount field has focus and is marked invalid

### Requirement: Remaining budget hint
The system SHALL show how much budget remains in the selected category for the month of the chosen date, excluding the expense being edited.

#### Scenario: Hint for a nearly used budget
- **GIVEN** Food has a ₹10,000 budget and ₹9,240 spent this month
- **WHEN** the user selects Food
- **THEN** "Food budget: ₹760 left this month" is shown

### Requirement: Edit an expense
The system SHALL let the user open an expense at /expenses/:id/edit with its current values and save changes to it.

#### Scenario: Changing the amount
- **WHEN** the user edits "Metro" to amount 650 and note "Metro card" and selects Save changes
- **THEN** the list shows "Metro card" with ₹650

#### Scenario: Unknown expense
- **WHEN** the user opens /expenses/does-not-exist/edit
- **THEN** "Expense not found" is shown with a link back to the expense list

### Requirement: Delete an expense with confirmation
The system SHALL ask for confirmation in a modal dialog before deleting an expense, and SHALL return focus to the page when the dialog closes.

#### Scenario: Confirmed delete
- **WHEN** the user selects Delete on an expense and confirms in the "Delete this expense?" dialog
- **THEN** the expense is removed and totals update

#### Scenario: Cancelled delete
- **WHEN** the user selects Cancel or presses Escape in the dialog
- **THEN** nothing is deleted

### Requirement: Keep data in the browser
The system SHALL keep expenses and categories in browser storage so they remain after a reload, and SHALL start with an empty list when stored data is missing or unreadable.

#### Scenario: Reload keeps data
- **WHEN** the user adds an expense and reloads the page
- **THEN** the expense is still listed

#### Scenario: Corrupt storage
- **GIVEN** stored expense data that is not valid JSON
- **WHEN** the app loads
- **THEN** it shows the empty state instead of failing

### Requirement: Sample data
The system SHALL offer a Load sample data action when there are no expenses, which fills six months of example expenses with the default categories.

#### Scenario: Loading sample data
- **WHEN** the user selects Load sample data on the empty dashboard
- **THEN** the dashboard shows ₹38,950 spent this month
