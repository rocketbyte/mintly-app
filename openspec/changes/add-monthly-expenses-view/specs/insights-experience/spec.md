# Insights Experience — Delta

## ADDED Requirements

### Requirement: The month in three readings
Spending MUST show the expenses of a month as All, Without cards and With interest, starting with All. All MUST be the same total as on Home. Each part MUST open the transactions or the card behind it. Without cards in the wallet, only the total MUST be shown.

#### Scenario: All expenses
- **Given** 96,480.25 spent in December, 31,240.50 of it on cards
- **When** Spending opens
- **Then** it shows 96,480.25, and below it 65,239.75 without cards and 31,240.50 on cards

#### Scenario: Without cards
- **When** the user chooses Without cards and opens its expenses
- **Then** Activity lists them, and its total is the figure that was shown

#### Scenario: With interest
- **Given** 420 of interest charged and 155 that depend on not paying a card
- **When** the user chooses With interest
- **Then** it shows 97,055.25, the two amounts in separate rows, and says that the second is an estimate

#### Scenario: Payment to a card
- **Given** a payment of 15,000 to a card in the month
- **Then** the screen says that it was not added, because those purchases already count

### Requirement: Unknown interest is said
When the interest of a month is not known, the app MUST say so and MUST NOT show zero.

#### Scenario: Month before the card was added
- **Given** a card added in December
- **When** the user looks at October with interest
- **Then** it says that the interest of that month is not known

### Requirement: Months can be compared
Spending MUST show the last six months with their parts, and choosing one MUST show the readings and the expenses of every month of that month, with its name. The same information MUST be available to a screen reader.

#### Scenario: Choosing October
- **When** the user chooses October in the chart
- **Then** the three readings are those of October, their title says October, and their rows open the transactions of October

### Requirement: What is paid every month is listed
Spending MUST list the expenses of every month with what is paid and what is still to come.

#### Scenario: Bill not paid yet
- **Given** a bill that is usually paid on the 5th and has not been paid this month
- **Then** it is listed as still to come, with its usual day
