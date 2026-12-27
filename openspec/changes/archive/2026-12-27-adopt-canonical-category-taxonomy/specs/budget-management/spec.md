# Budget Management — Delta

## MODIFIED Requirements

### Requirement: Manual total caps the category sliders
The total budget is set by the user as a manual amount (the "custom" budget). That amount MUST be the maximum of every category slider, and each category slider's minimum MUST be 0. A category limit MUST NOT exceed the total budget; when the user lowers the total below an existing category value, that category value MUST be clamped down to the new total before persisting. The categories shown MUST be drawn from the canonical taxonomy's expense categories (`food`, `groceries`, `transport`, `travel`, `shopping`, `bills`, `housing`, `health`, `entertainment`, `subscriptions`, `education`, `personal`) — `income`, `transfer`, and `other` are excluded from budgeting.

#### Scenario: Entered total becomes the slider max
- **Given** the user sets the total budget to $4,000
- **When** the category sliders render
- **Then** each category slider ranges from $0 to $4,000

#### Scenario: Budget categories use canonical keys
- **Given** the budget screen renders its category rows
- **When** a row is persisted
- **Then** its `category` is a canonical key (e.g. `bills`, not the old `services`; `housing`, not `home`)

#### Scenario: Lowering the total clamps categories
- **Given** a category limit is $1,500 and the total budget is $4,000
- **When** the user lowers the total budget to $1,000
- **Then** that category limit is clamped to $1,000 and the clamped budget is persisted
