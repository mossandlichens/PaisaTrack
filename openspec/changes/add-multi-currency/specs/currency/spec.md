# Spec Delta

## ADDED Requirements

### Requirement: Default main currency from the browser
On first use the system SHALL choose the main currency from the country of the browser's time zone, falling back to the region of the browser's language, without asking for location permission and without sending anything off the device. If no currency can be determined it SHALL use ₹ (INR).

#### Scenario: Time zone decides
- **GIVEN** the browser language is en-US and the time zone is Europe/Berlin
- **WHEN** a user opens the app for the first time
- **THEN** the main currency is euro (€)

#### Scenario: Language region when the time zone is not recognised
- **GIVEN** the browser language is en-US and the time zone is UTC
- **WHEN** a user opens the app for the first time
- **THEN** the main currency is US dollar ($) and amounts are shown in it

#### Scenario: Language without a region
- **GIVEN** the browser language is en and the time zone is Asia/Kolkata
- **WHEN** a user opens the app for the first time
- **THEN** the main currency is Indian rupee (₹)

#### Scenario: Cannot be detected
- **WHEN** neither the language nor the time zone maps to a currency
- **THEN** the main currency is Indian rupee (₹)

### Requirement: Change the main currency
The user SHALL be able to choose any supported currency as the main currency in Settings, and the choice SHALL be kept and used instead of the detected one.

#### Scenario: Manual choice wins
- **GIVEN** the detected currency is US dollar
- **WHEN** the user chooses euro (€) in Settings and reloads the page
- **THEN** the main currency is still euro

#### Scenario: Past expenses keep their amounts
- **GIVEN** an expense of ₹1,200 saved while the main currency was rupee
- **WHEN** the user changes the main currency to US dollar
- **THEN** the expense still shows ₹1,200 as its original amount and its converted value is shown in dollars

### Requirement: Money shown in the right currency
The system SHALL show totals, budgets, charts and reports in the main currency using that currency's symbol and its usual number format (for example ₹1,00,000, $1,234.50 and 1.234,50 €), and SHALL show an expense in another currency with its original amount and its converted value.

#### Scenario: Foreign expense in a list
- **GIVEN** the main currency is rupee and an expense of $25.00 converted at 84.00
- **WHEN** the expense list is shown
- **THEN** the row shows "$25.00" and "₹2,100"

#### Scenario: Totals use the main currency
- **GIVEN** expenses of ₹1,000 and $25.00 (rate 84.00)
- **WHEN** the dashboard total is shown
- **THEN** it reads ₹3,100

### Requirement: Automatic exchange rates
When an expense's currency differs from the main currency, the system SHALL fetch the rate for the expense's date, show it before saving, and save it with the expense. Rates already fetched SHALL be reused without a new request.

#### Scenario: Rate fetched
- **WHEN** the user picks US dollar for a rupee-based app and enters the date 2026-12-20
- **THEN** the rate for 2026-12-20 is shown on the form and the converted amount is updated

#### Scenario: Rate reused
- **WHEN** a second expense uses the same currency and date
- **THEN** no new request is made

### Requirement: Manual rate and offline use
The user SHALL be able to enter or edit the exchange rate, and the form SHALL still save when rates cannot be fetched, using the rate the user entered.

#### Scenario: Offline
- **GIVEN** the rate service cannot be reached
- **WHEN** the user picks US dollar for an expense
- **THEN** a message says the rate could not be fetched, the rate field is editable, and the expense saves once a rate above 0 is entered

#### Scenario: Override
- **GIVEN** a fetched rate of 84.10
- **WHEN** the user changes the rate to 83.50
- **THEN** the converted amount uses 83.50 and that rate is saved

### Requirement: Rate lookups reveal nothing private
Requests for exchange rates SHALL contain only the currency codes and the date, never amounts, notes, categories or the user's identity.

#### Scenario: Request contents
- **WHEN** a rate is fetched for an expense of $25.00 with the note "Dinner"
- **THEN** the request contains only the two currency codes and the date

### Requirement: Budgets and sample data follow the main currency
Category budgets SHALL be amounts in the main currency. Default category budgets SHALL be set only when the main currency is Indian rupee and SHALL otherwise start unset. Loading the sample data SHALL switch the main currency to Indian rupee, because the sample is in rupees.

#### Scenario: Non-rupee first use
- **GIVEN** a first visit with the main currency detected as US dollar
- **WHEN** the Categories screen opens
- **THEN** no category has a budget and no amount is shown in rupees

#### Scenario: Sample data
- **GIVEN** the main currency is US dollar
- **WHEN** the user loads the sample data
- **THEN** the main currency becomes rupee and the sample amounts and ₹45,000 of budgets are shown
