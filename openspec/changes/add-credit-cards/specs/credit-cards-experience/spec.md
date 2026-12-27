# Credit Cards Experience — Delta

## ADDED Requirements

### Requirement: Card representation
Each card MUST be drawn in the proportions of a physical card with its name, network, last four digits, cardholder name and expiry. Missing details MUST be left out, not replaced with invented ones. The other digits MUST appear only as dots.

#### Scenario: Card without expiry
- **Given** a card saved without an expiry date
- **When** it is shown
- **Then** no expiry label or placeholder date appears

### Requirement: Amount due comes first
The Cards screen MUST lead with the amount to pay and its due date, and MUST offer the full amount, the minimum and another amount.

#### Scenario: Choosing the minimum
- **Given** a statement that is not paid
- **When** the user selects the minimum
- **Then** the screen shows how much of it is interest and fees, how much reduces the debt, and the estimated charges on the next statement

### Requirement: Over the limit is explained
When a card is over its limit the screen MUST show by how much and what payment brings it back.

#### Scenario: Over the limit
- **Given** a card 3,000 over its limit
- **When** the Cards screen opens
- **Then** it states the 3,000 excess and the amount needed to return under the limit

### Requirement: Register with what the statement shows
Adding a card MUST require only the name, last four digits, limit, rate, statement day and due day. The form MUST state that the full number and security code are not needed.

#### Scenario: Shortest path
- **When** the user fills only the required fields and saves
- **Then** the card appears with nothing due

### Requirement: Read-only for members
A member viewing a shared wallet MUST see its cards without any control that changes them.

#### Scenario: Member opens Cards
- **Given** a member viewing a shared wallet
- **When** they open the Cards screen
- **Then** add, edit, delete and record-payment controls are absent
