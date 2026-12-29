# Spec Delta

## ADDED Requirements

### Requirement: Choose a statement and map its columns
The user SHALL be able to choose a bank statement CSV and tell the system which columns hold the date, the description and the amount (or separate debit and credit columns), and the date format. Columns for category, currency and payment method SHALL be optional; a category column that names an existing category SHALL be used instead of a suggestion. The chosen mapping SHALL be remembered for statements with the same header row.

#### Scenario: Guess the columns
- **WHEN** a statement with the headers "Txn Date, Description, Debit, Credit, Balance" is chosen
- **THEN** the date, description, debit and credit columns are pre-selected and the user can change them

#### Scenario: Mapping remembered
- **GIVEN** the user imported a statement with a given header row before
- **WHEN** they choose another statement with the same header row
- **THEN** the same mapping is applied and the preview is shown directly

#### Scenario: Not a statement
- **WHEN** the file is empty or has no row that parses as a date and an amount
- **THEN** nothing is imported and a message explains what was expected

### Requirement: Show the expected file format and a sample file
The first import screen SHALL describe the file the system expects, with a short example table, and SHALL offer a sample CSV to download that the user can edit and import unchanged in layout. The sample SHALL use the PaisaTrack column names so that its columns are recognised without mapping, and SHALL contain rows in the main currency and in another currency.

#### Scenario: Format help shown
- **WHEN** the import screen opens
- **THEN** it lists the columns date, amount, currency, category, payment and note with what each accepts (date as YYYY-MM-DD, amount as a number, currency as a code such as INR or USD, category as one of the user's category names), says which are optional, and shows an example of three rows

#### Scenario: Download the sample
- **WHEN** the user selects "Download sample file"
- **THEN** a file paisatrack-sample-import.csv is downloaded with the header date,amount,currency,category,payment,note and example rows that use the user's own category names

#### Scenario: The sample imports as it is
- **WHEN** the downloaded sample is chosen on the import screen
- **THEN** its columns are mapped automatically, every row appears in the preview with its category, and the foreign-currency row gets an exchange rate

#### Scenario: Help is accessible
- **WHEN** axe-core scans the import screen with the format help shown
- **THEN** it reports no violations and the example table is a real table with column headers

### Requirement: Preview before saving
The system SHALL show every parsed row with its date, description, amount and currency, a suggested category, and its status, and SHALL save nothing until the user confirms.

#### Scenario: Preview shown
- **WHEN** a mapped statement with 12 debit rows is previewed
- **THEN** a table lists the 12 rows and "Import 12 expenses" is available

#### Scenario: Nothing saved without confirming
- **WHEN** the user leaves the preview without confirming
- **THEN** no expense has been added

### Requirement: Debits become expenses
Debit (money out) rows SHALL become expenses. Credit (money in) rows SHALL be left out by default and the user SHALL be able to include them.

#### Scenario: Credits skipped
- **GIVEN** a statement with 10 debits and 2 credits
- **WHEN** the preview is shown
- **THEN** the 10 debits are selected and the 2 credits are shown as "Skipped: money in"

### Requirement: Suggest a category
The system SHALL suggest a category for each row from its description, using the user's past expenses and category names, and the user SHALL be able to change it per row or for several rows at once. Rows without a confident suggestion SHALL need a category before they can be imported.

#### Scenario: Learned from history
- **GIVEN** an earlier expense with the note "SWIGGY ORDER 4412" in Food
- **WHEN** a row described "SWIGGY ORDER 5521" is previewed
- **THEN** its suggested category is Food

#### Scenario: No suggestion
- **WHEN** a row's description matches nothing
- **THEN** its category shows "Choose a category" and the import button stays disabled until it is chosen or the row is deselected

### Requirement: Detect duplicates
The system SHALL mark rows that match an existing expense on date, amount and currency as "Possible duplicate" and leave them unselected.

#### Scenario: Imported twice
- **GIVEN** a statement already imported
- **WHEN** the same file is previewed again
- **THEN** every row is marked "Possible duplicate" and none is selected

### Requirement: Currency in statements
Rows SHALL use the statement's currency column when there is one, and otherwise the currency the user chooses for the file (default: the main currency). Rows in another currency SHALL get an exchange rate as for any expense.

#### Scenario: Foreign row
- **GIVEN** a main currency of rupee and a row with the currency USD and amount 25.00
- **WHEN** the row is imported
- **THEN** the expense has currency USD, amount 25.00 and a rate for the row's date

### Requirement: Result and privacy
After confirming, the system SHALL report how many expenses were added and how many rows were skipped and why, and SHALL announce the result to assistive technology. The file SHALL be read in the browser and never sent anywhere.

#### Scenario: Result message
- **WHEN** the user imports 10 selected rows and 2 were skipped
- **THEN** "Imported 10 expenses. Skipped 2." is shown as a status message

#### Scenario: No upload
- **WHEN** a statement is imported
- **THEN** no network request contains the file's contents

### Requirement: Accessible import
The import screens SHALL meet WCAG 2.2 AA, work at 390 px wide without horizontal page scrolling, and be fully usable with the keyboard.

#### Scenario: Automated check
- **WHEN** axe-core scans the mapping step and the preview step
- **THEN** it reports no violations
