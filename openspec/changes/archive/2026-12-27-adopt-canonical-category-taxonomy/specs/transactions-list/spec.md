# Transactions List — Delta

## ADDED Requirements

### Requirement: Raw categories resolve to a canonical key
Before rendering a transaction's category icon or label, the client MUST resolve the raw category string to a canonical `CategoryKey` via a single resolver. Resolution MUST be case-insensitive, MUST map known legacy/foreign synonyms to the nearest canonical key (e.g. `Food`→`food`, `Bills`→`bills`, `Healthcare`→`health`, `Travel`→`travel`, `Subscription`→`subscriptions`, `Transfer`→`transfer`, and the old client keys `services`→`bills`, `home`→`housing`), and MUST fall back to `other` only when nothing matches. A category with a real match MUST NOT render the `other` icon.

#### Scenario: Capitalized backend value resolves
- **Given** a transaction with category `"Food"`
- **When** the row renders
- **Then** it resolves to `food` and shows the food icon, not `other`

#### Scenario: Synonyms map to the nearest canonical key
- **Given** transactions with `"Bills"`, `"Healthcare"`, `"Travel"`, and `"Subscription"`
- **When** the rows render
- **Then** they resolve to `bills`, `health`, `transport`+`travel` (travel→`travel`), and `subscriptions` respectively, each with its own icon

#### Scenario: Truly unknown value falls back
- **Given** a transaction with category `"Zzz"`
- **When** the row renders
- **Then** it resolves to `other`
