# Transactions List — Delta

## ADDED Requirements

### Requirement: Category icon matches the budget screen
Each transaction row MUST render its category icon from the shared category mapping, producing the identical visual used on the budget settings screen — a tile tinted with the category's color and the category's emoji glyph. The same category MUST look the same in the transactions list and the budget settings screen. An unknown or missing category MUST fall back to the "other" category's icon.

#### Scenario: Food row matches the budget screen
- **Given** a transaction categorized as `food`
- **When** it renders in the transactions list and `food` also appears on the budget settings screen
- **Then** both show the same tinted tile and the same `food` emoji

#### Scenario: Unknown category falls back
- **Given** a transaction whose category is not in the mapping
- **When** the row renders
- **Then** it shows the "other" category icon rather than an empty tile or a crash

> Note: resolving a raw backend category string to a `CategoryKey` (casing/synonyms) is owned by the `adopt-canonical-category-taxonomy` change. `CategoryBadge` consumes that resolver.
