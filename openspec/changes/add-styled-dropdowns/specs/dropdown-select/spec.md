# Spec Delta

## ADDED Requirements

### Requirement: Styled dropdown for choices
Every choice from a fixed list (category, payment method, currency, month, sort order, category filter) SHALL use one styled dropdown that shows the chosen item on a button and opens a list of items under it, and SHALL look the same in every browser.

#### Scenario: Open and choose
- **WHEN** the user selects the Category button on the add expense form and chooses "Food"
- **THEN** the list closes and the button shows "Food"

#### Scenario: Chosen item is marked
- **WHEN** the list is open and the current value is "UPI"
- **THEN** the item "UPI" shows a check mark and is announced as selected

#### Scenario: Value is saved
- **WHEN** the user saves the form after choosing a payment method
- **THEN** the expense has that payment method

### Requirement: Keyboard and assistive technology
The dropdown SHALL be usable with the keyboard alone: Enter, Space or the Down arrow open it, the arrow keys move, Home and End jump, typing letters moves to a matching item, Enter chooses, and Escape closes it and returns focus to the button. It SHALL expose its label, its value and its open state to assistive technology.

#### Scenario: Keyboard choice
- **WHEN** a keyboard user focuses Payment, presses Down, moves to "Card" and presses Enter
- **THEN** Payment shows "Card" and focus is on the button

#### Scenario: Type to find
- **WHEN** the list of currencies is open and the user types "eur"
- **THEN** the item "EUR" is highlighted

#### Scenario: Escape
- **WHEN** the user presses Escape with the list open
- **THEN** the list closes, the value is unchanged and focus is on the button

#### Scenario: Name and label
- **WHEN** axe-core scans a form with dropdowns, open and closed
- **THEN** it reports no violations and each dropdown has an accessible name from its visible label

### Requirement: Form behaviour is kept
A dropdown SHALL keep the label, the required and invalid states and the error message of the field it replaces, and SHALL take part in form submission with its name and value.

#### Scenario: Error state
- **GIVEN** the category is required and empty
- **WHEN** the user saves the form
- **THEN** the dropdown is marked invalid, the message is linked to it and focus goes to it

#### Scenario: Placeholder
- **WHEN** no category is chosen yet
- **THEN** the button shows "Choose a category" in the muted colour

### Requirement: Long lists scroll
A list taller than the space available SHALL scroll within the screen, and the chosen item SHALL be visible when it opens.

#### Scenario: Currencies
- **WHEN** the currency list opens at 390 px wide and 640 px high
- **THEN** it fits the screen, scrolls, and the chosen currency is in view

### Requirement: Looks and fits the design
The dropdown SHALL meet WCAG 2.2 AA contrast for its text, border, focus ring and check mark in light and dark mode, SHALL have a target at least 44 px high on touch screens, and SHALL work at 390 px wide without horizontal page scrolling. On the dark sidebar it SHALL use the sidebar colours.

#### Scenario: Contrast
- **WHEN** axe-core scans the add expense form, the list filters and the sidebar in light and dark mode at 390 px
- **THEN** it reports no violations

#### Scenario: Focus ring
- **WHEN** the dropdown button has keyboard focus
- **THEN** a visible focus ring with at least 3:1 contrast surrounds it

#### Scenario: Sidebar
- **WHEN** the currency dropdown is shown in the sidebar
- **THEN** the button and the list use the sidebar colours and the text is readable

### Requirement: Existing screens keep working
Replacing the controls SHALL not change what the screens do: the category filter narrows the list, the sort order sorts it, the month shows that month's report, and a currency change updates all amounts.

#### Scenario: Filter
- **WHEN** the user chooses the category Transport in the list filter
- **THEN** only Transport expenses are listed and the total follows

#### Scenario: Month
- **WHEN** the user chooses another month on Reports
- **THEN** the report shows that month
