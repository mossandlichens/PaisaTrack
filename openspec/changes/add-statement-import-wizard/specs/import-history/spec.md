# Spec Delta

## ADDED Requirements

### Requirement: Record every import
Each completed import SHALL be recorded with its date and time, file name, account, the counts from the summary and the template used, and SHALL not include the file's contents.

#### Scenario: Entry created
- **WHEN** an import of 118 transactions finishes
- **THEN** the history lists it with the file name, date, account and "118 imported"

#### Scenario: No file contents
- **WHEN** the history is opened
- **THEN** it shows no description, amount or other row of the file

### Requirement: Undo an import
The user SHALL be able to undo an entire import after confirming, which removes exactly the expenses that import added and marks the entry as undone. Expenses the user added or imported otherwise SHALL not be touched.

#### Scenario: Undo
- **GIVEN** an import of 118 transactions and 40 expenses added by hand
- **WHEN** the user undoes the import and confirms
- **THEN** 40 expenses remain and the entry reads "Undone"

#### Scenario: Edited after import
- **GIVEN** 3 imported expenses were edited afterwards
- **WHEN** the user starts the undo
- **THEN** the confirmation says "3 of these expenses were edited since the import" before it removes them

#### Scenario: Undo twice
- **WHEN** an entry is already undone
- **THEN** it has no undo button

#### Scenario: Re-import after undo
- **GIVEN** an import that was undone
- **WHEN** the same file is imported again
- **THEN** its rows are not marked as duplicates

### Requirement: History screen
The history screen SHALL list imports newest first, show the counts, and link to the summary of each import.

#### Scenario: Empty
- **GIVEN** no imports
- **WHEN** the history opens
- **THEN** it says there are no imports yet and links to the import wizard

### Requirement: Accessible history
The history screen SHALL meet WCAG 2.2 AA and work at 390 px wide, and the undo confirmation SHALL be a dialog that traps focus and returns it to the Undo button when closed.

#### Scenario: Automated check
- **WHEN** axe-core scans the history screen and the undo dialog
- **THEN** it reports no violations
