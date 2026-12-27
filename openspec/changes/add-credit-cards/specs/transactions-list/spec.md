# Transactions List — Delta

## ADDED Requirements

### Requirement: Choose the card
When the user has cards, the add form MUST offer them as an optional choice, and an expense's menu MUST offer marking it as a card payment. Without cards neither MUST appear. Card payments MUST be left out of day totals.

#### Scenario: Marking a bank transfer
- **Given** an expense that was really a payment to a card
- **When** the user marks it as a payment to that card
- **Then** it stops counting as spending and lowers the card's balance
