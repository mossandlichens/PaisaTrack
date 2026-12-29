# Spec Delta

## ADDED Requirements

### Requirement: Step-by-step import wizard
The system SHALL guide an import through six steps in this order: Upload file, Choose method, Map columns, Validate and preview, Confirm import, Import summary. It SHALL show the current step and the total, let the user go back to an earlier step without losing their choices, and let them cancel at any step, which discards everything read from the file.

#### Scenario: Progress shown
- **WHEN** the wizard is on the third step
- **THEN** it shows "Step 3 of 6: Map columns" and the names of all six steps

#### Scenario: Going back keeps choices
- **GIVEN** the user mapped the columns and reached the preview
- **WHEN** they go back to Map columns
- **THEN** their mapping is still selected

#### Scenario: Cancel
- **WHEN** the user cancels on the preview step
- **THEN** no expense is added and the parsed file contents are discarded

### Requirement: Upload CSV, Excel and PDF files
The system SHALL accept CSV, XLSX, XLS and PDF files by choosing a file or dropping it, SHALL recognise the type from the file's content as well as its name, and SHALL refuse a file that is larger than 10 MB or has more than 20,000 rows with a message that says the limit.

#### Scenario: Recognised by content
- **WHEN** an XLSX file is chosen whose name ends in ".csv"
- **THEN** it is read as an Excel file

#### Scenario: Unsupported file
- **WHEN** an image or a Word document is chosen
- **THEN** nothing is read and the message names the supported types

#### Scenario: Too large
- **WHEN** a 12 MB file is chosen
- **THEN** it is refused with "Files up to 10 MB are supported."

#### Scenario: Damaged file
- **WHEN** a file with an Excel name but unreadable content is chosen
- **THEN** the message says the file could not be read and asks for another file

#### Scenario: Excel workbook with several sheets
- **WHEN** an XLSX file with three sheets is chosen
- **THEN** the user picks the sheet to import, and the sheet with the most rows is selected first

### Requirement: Protected and image-only files
The system SHALL ask for the password of a password-protected PDF or XLSX file, keep it only in memory, and discard it when the wizard closes. It SHALL tell the user when a PDF contains no selectable text and cannot be read.

#### Scenario: Password needed
- **WHEN** a password-protected PDF is chosen
- **THEN** a password field appears, and entering the right password continues to the next step

#### Scenario: Wrong password
- **WHEN** a wrong password is entered
- **THEN** the message says the password is not correct and the file stays selected

#### Scenario: Scanned PDF
- **WHEN** a PDF made of page images is chosen
- **THEN** the message says the file has no selectable text and suggests downloading the statement as CSV or Excel from the bank

### Requirement: Choose an import method
The system SHALL offer Automatic import and Manual mapping. Automatic SHALL be preselected when the layout was recognised with confidence, and Manual otherwise, with the reason shown.

#### Scenario: Recognised layout
- **WHEN** a statement whose columns were all detected is uploaded
- **THEN** Automatic is preselected and says what was detected

#### Scenario: Not recognised
- **WHEN** no date column can be found
- **THEN** Manual mapping is preselected and says "We could not find a date column"

### Requirement: Automatic detection independent of the bank
Automatic import SHALL find the header row (skipping title and summary lines above it), the date, description, amount, debit, credit, type, currency, reference and balance columns from header names in several wordings and from the values in each column, and SHALL work without any rule that is specific to one bank. It SHALL also detect the date format, the number format, the currency and whether amounts are signed or split into debit and credit.

#### Scenario: Header after a preamble
- **GIVEN** a file whose first six lines are the bank name, the account holder and a period
- **WHEN** it is uploaded
- **THEN** the header row is found and the first transaction row is the one after it

#### Scenario: Different wording
- **GIVEN** files with the headers "Txn Date / Narration / Withdrawal / Deposit / Balance" and "Booking date / Purpose / Amount (EUR)"
- **WHEN** each is uploaded
- **THEN** the date, description and amount columns (or debit and credit columns) are detected in both

#### Scenario: Date format from the data
- **GIVEN** a date column containing 25/12/2026 and 03/01/2027
- **WHEN** it is uploaded
- **THEN** the date format is day/month/year

#### Scenario: Ambiguous date format
- **GIVEN** a date column where every value could be day/month or month/day
- **WHEN** it is uploaded
- **THEN** the format is chosen from the account's region, the preview shows the dates as read, and the user can switch the format

#### Scenario: Number formats
- **GIVEN** amounts written as 1,23,456.78, 1.234,56, 1 234,56, (500.00), 500.00- and 500.00 Dr
- **WHEN** they are read
- **THEN** each is read as the right number, and the debit or negative ones as money out

#### Scenario: Currency detected
- **GIVEN** a header "Amount (EUR)", amounts such as "€12,50", or a currency column
- **WHEN** the file is read
- **THEN** the currency is EUR; with no sign of a currency the account's currency is used

### Requirement: Amount layouts
The system SHALL support a single signed amount column, separate debit and credit columns, an unsigned amount with a transaction type column (such as DR/CR, Debit/Credit, Withdrawal/Deposit), and amounts with a Dr or Cr suffix.

#### Scenario: Signed amount
- **GIVEN** a column where money out is negative
- **WHEN** it is mapped
- **THEN** negative values become expenses and positive values are treated as money in

#### Scenario: Debit and credit columns
- **GIVEN** separate Debit and Credit columns
- **WHEN** they are mapped
- **THEN** a value in Debit becomes an expense and a value in Credit is treated as money in

#### Scenario: Type column
- **GIVEN** an unsigned Amount column and a Type column with DR and CR
- **WHEN** they are mapped
- **THEN** DR rows become expenses and CR rows are treated as money in

### Requirement: Credits are skipped
Rows that are money in SHALL not be added as expenses, SHALL be counted as skipped in the summary, and SHALL be listed in the preview as "Skipped: money in".

#### Scenario: Credits skipped
- **GIVEN** a statement with 10 debits and 2 credits
- **WHEN** the preview is shown
- **THEN** the 10 debits are selected and the 2 credits are shown as skipped

### Requirement: Manual column mapping
The system SHALL show the first rows of the file as read and let the user map columns to transaction date, description, amount (or debit and credit), transaction type, currency, reference number, category and account balance, and choose the date format, the number format and the sign convention. Date and description and an amount (or debit and credit) SHALL be required.

#### Scenario: Raw preview
- **WHEN** the Map columns step opens
- **THEN** the first 10 rows of the file are shown in a table with a selector over each column

#### Scenario: Required fields
- **WHEN** no column is mapped to date
- **THEN** the Next button is disabled and a message says "Choose the date column"

#### Scenario: Optional fields
- **WHEN** reference number, balance and category are left unmapped
- **THEN** the import continues without them

#### Scenario: Skip header and footer lines
- **WHEN** the user sets "first transaction row" and "last transaction row" to exclude lines
- **THEN** only the rows between them are read

### Requirement: Mapping templates
The user SHALL be able to save a mapping as a named template, and the system SHALL apply a saved template automatically to a later file whose header row matches, before trying automatic detection. Templates SHALL be viewable, renamable and deletable. A template SHALL hold the mapping, formats and the account, and never any transaction data.

#### Scenario: Save
- **WHEN** the user checks "Save this mapping as a template", names it "Salary account" and finishes the import
- **THEN** the template appears in the list of templates

#### Scenario: Reuse
- **GIVEN** a saved template
- **WHEN** a new file with the same header row is uploaded
- **THEN** the template is applied, named on the method step, and the account is preselected

#### Scenario: Template no longer fits
- **GIVEN** a saved template for a different header row
- **WHEN** another file is uploaded
- **THEN** the template is not applied

#### Scenario: Manage
- **WHEN** the user deletes a template
- **THEN** later files are no longer matched to it

### Requirement: Choose the destination account
The system SHALL require the user to choose the account the transactions belong to, or create one, before the preview.

#### Scenario: No account yet
- **GIVEN** the user has no accounts
- **WHEN** they reach the account choice
- **THEN** they can create one with a name and a currency without leaving the wizard

#### Scenario: Account sets the default currency
- **GIVEN** an account in EUR and rows without a currency
- **WHEN** the preview is shown
- **THEN** the rows are in EUR

### Requirement: Keep each transaction's own currency
The system SHALL keep each row's original currency and amount and SHALL support several currencies in one file. A row whose currency differs from the main currency SHALL get an exchange rate for its date, which the user can edit.

#### Scenario: Mixed currencies
- **GIVEN** a file with rows in EUR and USD and a main currency of EUR
- **WHEN** the preview is shown
- **THEN** USD rows show their original amount and a rate, and EUR rows show no rate

#### Scenario: Rate not available
- **WHEN** a rate cannot be fetched for a row
- **THEN** the row shows "Enter the exchange rate" and cannot be imported until a rate is entered or the row is excluded

### Requirement: Categorise automatically
Each row SHALL get a category from the user's categorisation rules, then from similar past expenses, and rows with neither SHALL be given "Other" and marked "Check category". A category column that names an existing category SHALL be used when the row matches no rule.

#### Scenario: Rule applies
- **GIVEN** a rule "contains SWIGGY → Food"
- **WHEN** a row described "UPI-SWIGGY-4412" is previewed
- **THEN** its category is Food

#### Scenario: Nothing matches
- **WHEN** a row matches no rule and no past expense
- **THEN** its category is Other and it is marked "Check category", and it can still be imported

### Requirement: Detect duplicates
The system SHALL mark a row as a duplicate when it matches an existing expense of the same account on date, amount and currency and has a similar description or the same reference number, and when it repeats an earlier row of the same file with the same reference number. Rows that look the same but have no reference number SHALL be flagged "Repeated in file" and stay selected. Duplicates SHALL be unselected, say why, and the user SHALL be able to select them.

#### Scenario: Already imported
- **GIVEN** a statement already imported into the same account
- **WHEN** the same file is previewed again
- **THEN** every row is marked "Already imported" and none is selected

#### Scenario: Same reference in the file
- **GIVEN** two rows with the same reference number, date and amount
- **WHEN** the file is previewed
- **THEN** the second is marked "Duplicate of row N" and is unselected

#### Scenario: Two genuine purchases
- **GIVEN** two rows with the same date, amount and description but no reference number
- **WHEN** the file is previewed
- **THEN** both stay selected and are marked "Repeated in file"

#### Scenario: Other account
- **GIVEN** an expense with the same date and amount in a different account
- **WHEN** a row is previewed
- **THEN** it is not marked as a duplicate

### Requirement: Validate and preview before importing
The system SHALL show every row in a table with its date, description, amount, currency, category and status before anything is saved, SHALL let the user edit the date, description, amount, currency, rate and category of a row, exclude or include a row, change the category of several rows at once, and filter the table by All, Errors, Duplicates, Excluded and Needs review, and SHALL keep editing and large files usable by showing the rows in pages.

#### Scenario: Edit a row
- **WHEN** the user changes a row's category to Transport
- **THEN** the row shows Transport and the change is used by the import

#### Scenario: Exclude
- **WHEN** the user excludes a row
- **THEN** it is not imported and is counted as skipped

#### Scenario: Bulk category
- **WHEN** the user selects 5 rows and sets their category to Food
- **THEN** all 5 rows show Food

#### Scenario: Large file
- **GIVEN** a file with 2,000 rows
- **WHEN** the preview is shown
- **THEN** 100 rows are shown per page and the paging controls state the page and total

#### Scenario: Nothing saved yet
- **WHEN** the user leaves the preview without confirming
- **THEN** no expense has been added

### Requirement: Clear validation errors
A row that cannot be imported SHALL be marked with a message that says what is wrong and how to fix it, and the preview SHALL list the number of rows with errors. Rows with errors SHALL not be imported until they are fixed or excluded.

#### Scenario: Unreadable date
- **GIVEN** a row whose date cannot be read with the chosen date format
- **WHEN** the preview is shown
- **THEN** the row says "Date '31/02/2026' is not a valid date. Enter it as day/month/year."

#### Scenario: Bad amount
- **GIVEN** a row whose amount is not a number or is zero
- **WHEN** the preview is shown
- **THEN** the row says "Amount is missing or not a number" or "Amount must be more than 0"

#### Scenario: Errors block import
- **GIVEN** 3 rows with errors
- **WHEN** the user tries to confirm
- **THEN** the confirm step lists the 3 rows, the import button is disabled, and each can be fixed or excluded

### Requirement: Balance check
When a balance column is mapped, the system SHALL compare each row's balance with the previous balance and the amount and SHALL mark rows that do not add up as "Balance does not match", without blocking the import.

#### Scenario: Wrong sign convention
- **GIVEN** a file whose balance goes up when a debit is read as money out
- **WHEN** the preview is shown
- **THEN** the rows are marked and a hint suggests switching the sign convention

### Requirement: Confirm the import
The Confirm step SHALL state how many transactions will be added, to which account and in which currencies, and the user SHALL confirm before anything is saved. The import SHALL be saved as a single operation.

#### Scenario: Summary before saving
- **WHEN** the Confirm step opens with 118 selected rows
- **THEN** it says "Import 118 transactions into Salary account" and lists the currencies

### Requirement: Import summary
After an import the system SHALL show the number of transactions in total, imported, failed, skipped and duplicate, with the reasons, SHALL announce the result to assistive technology, and SHALL link to the import history.

#### Scenario: Counts
- **GIVEN** a file with 130 rows of which 118 were imported, 2 had errors that were left unfixed and excluded, 8 were money in and 2 were duplicates
- **WHEN** the import finishes
- **THEN** the summary shows total 130, imported 118, failed 2, skipped 8 and duplicates 2

#### Scenario: Announced
- **WHEN** the summary opens
- **THEN** "Imported 118 of 130 transactions" is announced as a status message

### Requirement: Files are processed privately
Files SHALL be read in the browser. File contents and passwords SHALL never be sent over the network and SHALL not be stored, and SHALL be discarded when the wizard closes. Only the expenses the user confirms, mapping templates (without data), the import history record and rules SHALL be stored.

#### Scenario: No upload
- **WHEN** a statement is imported
- **THEN** no network request contains the file's contents or the password

#### Scenario: Nothing kept
- **WHEN** the wizard is closed
- **THEN** the browser storage holds no row of the file apart from imported expenses

### Requirement: Untrusted file content is never run
The system SHALL not evaluate spreadsheet formulas, SHALL not run PDF scripts, SHALL show text from the file as text and never as markup, and SHALL read the file in a background worker so a malformed file cannot freeze or script the page.

#### Scenario: Formula in a cell
- **GIVEN** a spreadsheet cell with the formula =HYPERLINK("http://example.test","Pay")
- **WHEN** it is read
- **THEN** the cell is shown as its text and no link is followed

#### Scenario: Markup in a description
- **GIVEN** a description containing "<img src=x onerror=alert(1)>"
- **WHEN** it is previewed and imported
- **THEN** it is shown as plain text and nothing runs

#### Scenario: Worker failure
- **WHEN** the background reader fails on a malformed file
- **THEN** the wizard stays usable and says the file could not be read

### Requirement: Account numbers are not kept
The system SHALL not store account numbers found in a file, and SHALL keep from the user only the last four digits they type for an account.

#### Scenario: Number in a header line
- **GIVEN** a statement whose preamble includes a full account number
- **WHEN** it is imported
- **THEN** the number appears nowhere in browser storage

### Requirement: Exports are safe to open in a spreadsheet
CSV files exported by the system SHALL not start any cell with =, +, - or @ unescaped, so that a description from an import cannot run as a formula when the export is opened.

#### Scenario: Formula-like description
- **GIVEN** an expense with the note "=SUM(A1:A9)"
- **WHEN** the list is exported
- **THEN** the cell starts with an apostrophe so it is read as text

### Requirement: Format help and a sample file
The first step SHALL describe the files the wizard accepts and offer a sample CSV with the PaisaTrack column names that the user can download, edit and import with automatic mapping.

#### Scenario: Format help shown
- **WHEN** the wizard opens
- **THEN** it lists the accepted file types, the columns date, amount, currency, category, payment and note with what each accepts, and an example of three rows

#### Scenario: Download the sample
- **WHEN** the user selects "Download sample file"
- **THEN** paisatrack-sample-import.csv is downloaded with the user's own category names and rows in the main currency and another currency

#### Scenario: The sample imports as it is
- **WHEN** the sample is uploaded
- **THEN** Automatic is preselected and every column is mapped

### Requirement: Accessible and responsive wizard
Every step SHALL meet WCAG 2.2 AA, work at 390 px wide and at 320 px reflow without horizontal page scrolling, be fully usable with the keyboard, move focus to the step heading when the step changes, and show errors next to the field and in a summary at the top.

#### Scenario: Automated check
- **WHEN** axe-core scans each of the six steps in light and dark mode
- **THEN** it reports no violations

#### Scenario: Focus
- **WHEN** the user moves to the next step
- **THEN** keyboard focus is on that step's heading

#### Scenario: Phone preview
- **WHEN** the preview is shown at 390 px
- **THEN** each row appears as a card with its fields, and the page does not scroll sideways
