# Insights Experience — Delta

## ADDED Requirements

### Requirement: Home answers "how am I doing?"
On mobile, Home MUST show the blocks of this change's design.md in that order, and leave out a block that has nothing to say.

#### Scenario: Over budget
- **Given** a budget of 25,000, income of 2,000 and expenses of 26,000
- **When** Home opens
- **Then** it leads with "Over budget by 1,000", shows a full bar, and says nothing is left to spend safely

#### Scenario: New user
- **Given** a wallet without transactions
- **When** Home opens
- **Then** it offers to link an email account or add a transaction, and shows no zeros in charts

#### Scenario: First day of the month
- **Given** a wallet with transactions in earlier months and none in this one
- **When** Home opens
- **Then** it shows this month's figures, not the welcome of a new wallet

#### Scenario: Email that was never linked
- **Given** a user with transactions who never linked an email account, or who unlinked it
- **When** Home or Settings opens
- **Then** nothing says that the email stopped syncing; that is said only when the server lost its access

### Requirement: Changes in plain words
A comparison MUST say what it compares and in which direction, using the server's figures. Without a previous value it MUST be left out.

#### Scenario: Spending more
- **Given** expenses 20% higher than on the same days of last month
- **When** Home opens
- **Then** it says so in one sentence that names both periods

#### Scenario: Nothing to compare with
- **Given** no previous month
- **Then** no percentage is shown

### Requirement: Forecast is presented as an estimate
A projected amount MUST be labelled as an estimate, and MUST be replaced by "Too early to estimate" when the server sends none.

#### Scenario: Second day of the month
- **Given** no projection from the server
- **When** the forecast is shown
- **Then** it reads "Too early to estimate"

### Requirement: Analysis explains the period
The Analysis screen MUST show cash flow, savings rate, daily spending, categories with their change, fixed and variable spending, top merchants, recurring charges and card costs for the selected period.

#### Scenario: From a category to its transactions
- **Given** Analysis for last month
- **When** the user taps Groceries
- **Then** Activity opens with last month's groceries, and its total matches the figure tapped

### Requirement: Other currencies stay visible
Amounts in other currencies MUST be shown apart, never added. When most transactions of the period are in another currency, the owner MUST be offered to make it the main one.

#### Scenario: Wallet in the wrong currency
- **Given** a wallet in USD whose transactions this month are mostly in DOP
- **When** its owner opens Home
- **Then** the DOP totals are visible, with an offer to use DOP as the main currency
