# Insights Experience — Delta

## MODIFIED Requirements

### Requirement: Home answers "how am I doing?"
Home MUST show the blocks of the `redesign-app-experience` design.md in that order, for the period the user chose, and leave out a block that has nothing to say. The desktop MUST show the same blocks. An amount MUST NOT be repeated in two blocks, except the total in the centre of the donut. The amount of a single transaction, payment or category in a list is its own, also when it equals another figure.

#### Scenario: Over budget
- **Given** a budget of 25,000, income of 2,000 and expenses of 26,000
- **When** Home opens
- **Then** it leads with 26,000 spent of 25,000, says it is 1,000 over budget, shows a full bar, and says nothing is left to spend this month

#### Scenario: Month without income
- **Given** expenses of 2,000.50 this month and no income
- **When** Home opens
- **Then** 2,000.50 is said once, as what was spent; with a budget of 9,000 the balance says only that 6,999.50 is left, and without a budget, or past it, there is no balance block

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

#### Scenario: Last month
- **Given** the user chooses last month on Home
- **When** the figures load
- **Then** they are those of last month, without a daily allowance, a projection or coming payments, and Spending opens on last month too

#### Scenario: Payments together
- **Given** a card payment due in 3 days and a bill due next week
- **When** Home opens
- **Then** one block lists both, the card first, and says in words that it is due in 3 days

### Requirement: Suggestions on the dashboard
Home MUST show up to two suggestions of the latest daily report under Kualtico's note, the most urgent first, and each MUST open that report. It MUST show the date when the report is older than yesterday.

#### Scenario: Urgent first
- **Given** a report with a tip and an urgent suggestion
- **When** Home opens
- **Then** the urgent one is first, and says so with a word and not only with colour

#### Scenario: Report without suggestions
- **Given** the latest report has a summary and no suggestions
- **Then** its summary is shown and opens the report

#### Scenario: The report cannot be loaded
- **Given** the request of the report fails
- **When** Home opens
- **Then** the suggestions offer to try again, and the note and every other block work

### Requirement: Kualtico's note is near the top
The monthly note MUST be shown on Home after where the money went, on a surface of its own, with a way to ask about it. A user who may write it again MUST be able to do so there.

#### Scenario: Ask about the note
- **When** the user taps "Ask about this"
- **Then** the assistant opens with a question about the note written and not sent

#### Scenario: No note yet
- **Given** a month without a note
- **Then** one line says when it will be ready, as true for the activity of this month

## ADDED Requirements

### Requirement: Spending is one place
Spending MUST join the analysis of a period and the budget in two tabs, Month and Budget. Everything that Analysis and Plan offered before MUST be there, for owners and members alike.

#### Scenario: From the month to its limits
- **Given** the month is open
- **When** the owner presses Budget
- **Then** the budget and its limits open without leaving Spending

#### Scenario: After the update
- **Given** a user who used Plan before
- **When** they open Spending for the first time
- **Then** one line says that the plan is now in Budget, and it is not shown again
