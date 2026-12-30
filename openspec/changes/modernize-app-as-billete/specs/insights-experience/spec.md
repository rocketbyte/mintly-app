# Insights Experience — Delta

## ADDED Requirements

### Requirement: Interest of the month, calculated and projected
With interest, Spending MUST show two amounts apart: the calculated one, already certain in the month, and the projected one, what the cards will charge if what was spent is not paid. Each card MUST have its own row with its dates. The projected amount MUST be marked as an estimate, and MUST NOT be added to the month when it is charged in another.

#### Scenario: Three cards with different days
- **Given** 420 calculated, and 700, 900 and 250 projected on three cards
- **When** the user opens December with interest
- **Then** it shows 420.00 and 1,850.00, and each card with what it owes, by when to pay, and the date and amount of each charge

#### Scenario: Charged in the next month
- **Given** 900 projected for January 20
- **When** the user looks at the total of December with interest
- **Then** the 900 are not in it, and the screen says so

#### Scenario: Paying on time
- **Given** 1,850 projected and nothing that can no longer be avoided
- **Then** the screen says that paying on time avoids the 1,850

#### Scenario: Earlier month
- **Given** a month whose bills were already charged
- **When** the user opens it with interest
- **Then** it shows only the calculated interest

#### Scenario: Without colour
- **Given** a user who cannot tell the colours apart
- **Then** calculated and projected are told apart by their name and by a solid and a striped mark
