# Credit Cards Experience — Delta

## ADDED Requirements

### Requirement: What happens if I don't pay
Spending and the page of each card MUST compare paying everything, the minimum and nothing over the next 12 months, with the interest and fees that each adds and what is still owed. It MUST say that it is an estimate without new purchases, and what to pay and by when to add no interest.

#### Scenario: One card
- **Given** a statement of 18,420.00 due on January 12
- **When** the comparison is shown
- **Then** paying nothing adds 10,800 and leaves 29,220 owed, paying the minimum adds 6,826 and leaves 6,673, and paying all by January 12 adds nothing

#### Scenario: Several cards
- **Given** two cards with debt
- **When** the comparison opens in Spending
- **Then** it adds both, and the user can choose one of them

#### Scenario: Overdue
- **Given** a card whose due date passed without payment
- **Then** it says that paying today stops adding interest, and does not give a past date as the limit

#### Scenario: Nothing owed
- **Given** cards without debt or loans
- **Then** the comparison is left out

#### Scenario: Read-only member
- **Given** a member of a shared wallet
- **Then** they see the comparison, without a control to record a payment
