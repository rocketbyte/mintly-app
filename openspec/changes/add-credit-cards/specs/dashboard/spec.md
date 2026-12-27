# Dashboard — Delta

## ADDED Requirements

### Requirement: Next card payment
When a card has an amount due, the dashboard MUST show one line with the total due and the nearest due date, opening the Cards screen. With no cards or nothing due it MUST show nothing.

#### Scenario: No cards
- **Given** a user without cards
- **When** the dashboard opens
- **Then** no card message or prompt appears

### Requirement: Card costs are visible in the balance
When the balance includes estimated card interest or fees, the dashboard MUST say how much.

#### Scenario: Interest this month
- **Given** 120 of card costs this month
- **When** the balance is shown
- **Then** it states that 120 of card interest and fees is included
