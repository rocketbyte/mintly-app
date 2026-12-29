# Insights Experience — Delta

## MODIFIED Requirements

### Requirement: Home answers "how am I doing?"
On mobile, Home MUST show the blocks of the `restore-friendly-design` design.md in that order, for the period the user chose, and leave out a block that has nothing to say. The desktop dashboard MUST show the same blocks. An amount MUST NOT be repeated in two blocks, except the total in the centre of the donut. The amount of a single transaction, payment or category in a list is its own, also when it equals another figure.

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
- **Then** they are those of last month, without a daily allowance, a projection or coming payments, and Analysis opens on last month too

## ADDED Requirements

### Requirement: Categories as a donut
The dashboard and Analysis MUST show how the spending of the period is shared between categories as a donut with a legend. It MUST show at most five categories and group everything else in one slice, and its parts MUST add up to the total spent.

#### Scenario: Many categories
- **Given** spending in nine categories
- **When** Home opens
- **Then** the donut shows the five largest that reach 3%, and "The rest" with the remaining amount

#### Scenario: Choosing a category
- **When** the user chooses Groceries in the donut or in its legend
- **Then** the centre shows the amount and percent of Groceries, and its transactions of that period can be opened

#### Scenario: Screen reader
- **When** a screen reader reaches the donut
- **Then** it reads each category with its amount and percent, and can choose one

#### Scenario: Nothing spent
- **Given** a period with income only
- **Then** no donut is drawn, and one sentence says that nothing was spent

### Requirement: Key figures explain themselves
For the current month, the spent block MUST show the estimate for the month end, the daily average and the fixed expenses, and each MUST open a short explanation of what it means and how it is worked out.

#### Scenario: Daily average
- **Given** a budget with money left
- **When** the user taps the daily average
- **Then** an explanation opens that also says how much can be spent per day and what is kept for fixed expenses

#### Scenario: Too early
- **Given** no projection from the server
- **Then** the estimate says that it is too early, and its explanation says why

### Requirement: Suggestions on the dashboard
The dashboard MUST show up to three suggestions of the latest daily report, the most urgent first, and each MUST open that report. It MUST show the date when the report is older than yesterday.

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
- **Then** that block offers to try again, and every other block works

### Requirement: Kualtico's note is near the top
The monthly note MUST be shown after the balance, on a surface of its own, with a way to ask about it. A user who may write it again MUST be able to do so there.

#### Scenario: Ask about the note
- **When** the user taps "Ask about this"
- **Then** the assistant opens with a question about the note written and not sent

#### Scenario: No note yet
- **Given** a month without a note
- **Then** one line says when it will be ready, as true for the activity of this month
