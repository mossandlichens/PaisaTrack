# category-budgets Specification

## Purpose

Lets the user organise spending into categories, give each a colour and a monthly budget, and see how much of each budget is used.

## Requirements

### Requirement: Default categories
The system SHALL start with Rent ₹15,000, Food ₹10,000, Shopping ₹6,000, Transport ₹5,000, Bills ₹4,000 and Other ₹5,000, totalling ₹45,000 a month.

#### Scenario: First visit
- **WHEN** a new user opens /categories
- **THEN** six categories are shown and the header reads "Monthly budgets total ₹45,000"

### Requirement: Category budget card
The system SHALL show, for each category, the amount spent this month against its budget with a progress bar and a status line.

#### Scenario: Status levels
- **WHEN** a category has used less than 80%, between 80% and 99%, exactly 100% or more than 100% of its budget
- **THEN** the status reads "N% used · ₹X left", the same text in the warning colour, "Budget fully used" or "Over budget by ₹X" respectively

#### Scenario: No budget
- **WHEN** a category has a budget of ₹0
- **THEN** the card reads "Set a budget to track this category"

### Requirement: Add a category
The system SHALL let the user add a category with a unique name (case-insensitive), a monthly budget of ₹0 or more and a colour from the accessible palette.

#### Scenario: New category
- **WHEN** the user adds "Health" with budget 3000 and colour Pink
- **THEN** a Health card appears and the category can be chosen on the expense form and in filters

#### Scenario: Duplicate name
- **WHEN** the user adds "food" while Food exists
- **THEN** "A category with this name already exists" is shown and nothing is added

### Requirement: Edit a category
The system SHALL let the user change a category's name, budget and colour; existing expenses keep their category.

#### Scenario: Raising a budget
- **WHEN** the user edits Food's budget to 12000
- **THEN** the Food card shows "of ₹12,000"

### Requirement: Budget total preview
The system SHALL show the total monthly budget that will result before the user saves a new or edited category.

#### Scenario: Preview while adding
- **GIVEN** budgets total ₹45,000
- **WHEN** the user enters a 3000 budget for a new category
- **THEN** "Total budgets will become ₹48,000 a month." is shown

### Requirement: Accessible category colours
The system SHALL offer only colours with at least 3:1 contrast against white and against the progress bar track.

#### Scenario: Palette
- **WHEN** the user opens the colour choices
- **THEN** Navy, Saffron, Purple, Green, Blue, Stone and Pink are offered, each as a named toggle button
