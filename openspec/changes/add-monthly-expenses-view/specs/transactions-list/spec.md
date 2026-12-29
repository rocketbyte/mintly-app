# Transactions List — Delta

## ADDED Requirements

### Requirement: Filter by how it was paid
The filter Paid with MUST offer anything, without cards, any card, and each card by its name and last digits.

#### Scenario: Without cards
- **When** the user chooses Without cards for this month
- **Then** the filter reads "Without cards", and the total is the one that Spending shows without cards
