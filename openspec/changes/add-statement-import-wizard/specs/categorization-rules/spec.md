# Spec Delta

## ADDED Requirements

### Requirement: Rules that set a category
The user SHALL be able to create rules of the form "description contains TEXT → category", change their order, edit and delete them. Matching SHALL ignore upper and lower case and extra spaces, and the first matching rule in the user's order SHALL win.

#### Scenario: First rule wins
- **GIVEN** rules "AMAZON → Shopping" above "AMAZON PRIME → Entertainment"
- **WHEN** a description "AMAZON PRIME VIDEO" is categorised
- **THEN** its category is Shopping

#### Scenario: Reorder
- **WHEN** the user moves "AMAZON PRIME" above "AMAZON"
- **THEN** "AMAZON PRIME VIDEO" is categorised as Entertainment

#### Scenario: Empty text
- **WHEN** a rule is saved with no text
- **THEN** it is not saved and the message says "Enter the text to look for"

#### Scenario: Deleted category
- **GIVEN** a rule for a category that was later deleted
- **WHEN** descriptions are categorised
- **THEN** the rule is ignored and shown as "Category no longer exists" on the rules screen

### Requirement: Suggestions from past expenses
When no rule matches, the system SHALL suggest the category of the past expense whose note shares the most words with the description, and none when no word is shared. Results SHALL be the same for the same data.

#### Scenario: Learned
- **GIVEN** a past expense "Swiggy dinner" in Food
- **WHEN** "SWIGGY ORDER 4412" is categorised
- **THEN** the suggestion is Food

#### Scenario: Nothing shared
- **WHEN** a description shares no word with any past expense
- **THEN** there is no suggestion

### Requirement: Create a rule from the preview
The import preview SHALL let the user turn a row's description and category into a rule with "Always categorise like this", and SHALL apply it to the other rows of the file straight away.

#### Scenario: Always like this
- **GIVEN** 6 rows containing "UBER"
- **WHEN** the user sets one to Transport and selects "Always categorise like this"
- **THEN** a rule "UBER → Transport" exists and the other 5 rows show Transport

### Requirement: Accessible rules screen
The rules screen SHALL meet WCAG 2.2 AA, work at 390 px wide, and offer move up and move down buttons so ordering does not depend on dragging.

#### Scenario: Keyboard reorder
- **WHEN** a keyboard user selects "Move up" on the second rule
- **THEN** it becomes the first rule and the change is announced
