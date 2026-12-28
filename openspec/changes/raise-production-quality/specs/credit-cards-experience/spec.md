# Credit Cards Experience — Delta

## ADDED Requirements

### Requirement: Part of the same app
Cards MUST use the shared tokens, primitives, states and formats. The drawn card MUST keep its proportions from 320 to 430 px wide, and its text MUST be readable on any card colour the user chooses.

#### Scenario: Light card colour
- **Given** a card with a very light colour
- **When** it is drawn
- **Then** its text is dark and has a contrast of at least 4.5:1

### Requirement: Order of importance
A card's page MUST show, in this order: what to pay and by when; full, minimum or another amount with its effect; what is owed and the credit available; charges expected on the next statement; loans; and its transactions.

#### Scenario: Overdue
- **Given** a missed minimum payment
- **When** the card opens
- **Then** the first thing shown is that it is overdue and the amount that solves it

#### Scenario: Overdue from an earlier statement
- **Given** an earlier statement's minimum payment was missed, and the current one is due on January 12
- **When** Home or Cards opens before that day
- **Then** it says that a payment is overdue, without giving January 12 as the day since when

#### Scenario: Money in favour
- **Given** a card paid above its debt
- **When** it opens
- **Then** it shows the credit in the user's favour, not a negative debt

### Requirement: Use of the limit
Each card and the total MUST show how much of the limit is used, with a neutral explanation from 30% and a warning from 90%.

#### Scenario: Half used
- **Given** 25,000 owed on a limit of 50,000
- **Then** it shows 50% used and explains why lower is better, without alarm

### Requirement: Paying is not spending
Where a card payment is shown or recorded, the app MUST say that it does not count as an expense because its purchases already did.

#### Scenario: Recording a payment
- **When** the user records a card payment
- **Then** the card's debt goes down and the month's expenses stay the same
