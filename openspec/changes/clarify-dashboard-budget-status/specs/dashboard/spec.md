# Dashboard — Delta

## ADDED Requirements

### Requirement: The balance says what it measures
When the balance is measured against the budget, its label MUST say so: the amount left of the budget, or the amount over it. When it is based on income, the label MUST name income instead of the budget. An amount over MUST be shown without a minus sign, because the label already says it.

#### Scenario: Over budget
- **Given** a budget of 25,000, income of 2,000 and expenses of 26,000 this month
- **When** the dashboard renders
- **Then** the balance reads "Over budget by" 1,000

#### Scenario: Within budget
- **Given** a budget of 25,000, income of 2,000 and expenses of 10,000 this month
- **When** the dashboard renders
- **Then** the balance reads "Left of your budget" 15,000

#### Scenario: Income above the budget
- **Given** a budget of 25,000, income of 40,000 and expenses of 26,000 this month
- **When** the dashboard renders
- **Then** the balance reads "Left of your income" 14,000

### Requirement: Income minus expenses is its own figure
When the balance is measured against the budget, the dashboard MUST also show income minus expenses for the period, labelled as such, next to income and expenses. It MUST NOT repeat the figure when the balance already equals it.

#### Scenario: Net beside a budget balance
- **Given** a budget of 25,000, income of 2,000 and expenses of 26,000 this month
- **When** the dashboard renders
- **Then** "Income minus expenses" shows −24,000

### Requirement: The budget bar matches total spending
The budget bar MUST represent all spending in the period, including categories without their own limit. Its fill MUST equal the percentage of the budget used, up to a full bar. From 100% the bar MUST be full and use the over-budget color. Without a budget, no bar or limit MUST appear.

#### Scenario: Only a total budget
- **Given** a total budget of 25,000 with no category limits, and 10,000 spent
- **When** the dashboard renders
- **Then** the bar is 40% full

#### Scenario: Budget exceeded
- **Given** 26,000 spent of a 25,000 budget
- **When** the dashboard renders
- **Then** the bar is full and in the over-budget color

#### Scenario: Hidden budget values
- **Given** a member who cannot see budget values, and a server percentage of 60
- **When** the dashboard renders
- **Then** the bar is 60% full and no budget amount appears

### Requirement: The empty monthly note tells the truth
When no monthly note exists yet, the message MUST depend on whether the current month has transactions. With transactions, it MUST say the note is prepared overnight. Without them, it MUST say the note needs some activity first.

#### Scenario: Activity but no note yet
- **Given** the current month has 3 transactions and no note
- **When** the dashboard renders
- **Then** the message says the note is prepared overnight

### Requirement: Dashboard cards line up
On mobile, every dashboard card, including the one to connect Gmail, MUST share the same left and right edges and the same space between cards.

#### Scenario: Gmail not connected
- **Given** the user has not connected Gmail
- **When** the dashboard renders on a phone
- **Then** the Gmail card is as wide as the cards below it and does not touch them
