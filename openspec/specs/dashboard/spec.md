# dashboard Specification

## Purpose

Gives the user an at-a-glance view of the selected month: totals, budget left, where money went, recent expenses and budget warnings.

## Requirements

### Requirement: Month selection
The system SHALL show the current month by default and let the user choose any month that has expenses; every figure on the dashboard SHALL follow the selected month.

#### Scenario: Choosing an earlier month
- **WHEN** the user selects November 2026
- **THEN** the summary cards, category chart and recent expenses show November figures

### Requirement: Summary cards
The system SHALL show Spent this month (with the change against the previous month), Budget left (with days to go in the current month), Top category with its share, and Daily average over the days elapsed.

#### Scenario: Sample month
- **GIVEN** the sample data on day 21 of the month
- **WHEN** the user opens the dashboard
- **THEN** the cards show ₹38,950 spent, ₹6,050 budget left, top category Rent at 38.5% and a ₹1,855 daily average

#### Scenario: Spending more than last month
- **WHEN** this month's spending is ₹1,350 higher than last month's
- **THEN** the card reads "₹1,350 more than last month" in the warning colour

### Requirement: Spending by category chart
The system SHALL show a donut chart of the month's spending by category with the total in the centre, a legend with amount and percentage per category, and a text alternative listing every category.

#### Scenario: Chart description
- **WHEN** the dashboard shows the sample month
- **THEN** the chart's accessible name begins "Spending by category: Rent ₹15,000 (38.5%)"

### Requirement: Six-month trend chart
The system SHALL show a bar chart of totals for the selected month and the five months before it, with the selected month highlighted and a value label on each bar.

#### Scenario: Trend months
- **WHEN** the selected month is December 2026
- **THEN** bars are shown for July to December 2026 with December highlighted

### Requirement: Budget alert
The system SHALL show a status message when any category has used at least 80% but less than 100% of its budget, naming the most-used such category and the amount left.

#### Scenario: Alert at 80%
- **GIVEN** Food has a ₹10,000 budget
- **WHEN** the user records ₹8,000 of Food this month
- **THEN** "Food is at 80% of its budget. ₹2,000 left this month." is announced

### Requirement: Recent expenses and budgets
The system SHALL list the five newest expenses of the month with a link to the full list, and up to four categories with spending and budget left, ordered by share used.

#### Scenario: Recent list
- **WHEN** the month has more than five expenses
- **THEN** five rows are shown and "View all" links to /expenses

### Requirement: Empty dashboard
The system SHALL show an empty state with Add your first expense and Load sample data when no expenses exist.

#### Scenario: New user
- **WHEN** a user with no expenses opens the dashboard
- **THEN** "No expenses yet" is shown with both actions
