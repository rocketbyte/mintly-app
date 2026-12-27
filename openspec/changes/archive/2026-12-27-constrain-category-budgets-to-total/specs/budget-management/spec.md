# Budget Management — Delta

## ADDED Requirements

### Requirement: Category limits cannot exceed the total budget
The sum of all category limits MUST never exceed the total budget. To enforce this, each category slider's maximum MUST be the **remaining headroom** — the total budget minus the sum of every *other* category's limit — rather than the full total. A category's minimum remains 0. As any category changes, the other categories' effective maxima MUST update reactively so the combined allocation can never surpass the total.

#### Scenario: Health stops at the remaining budget
- **Given** a total budget of $10,000 with $5,000 already allocated across other categories
- **When** the user drags the Health slider up
- **Then** the Health slider stops at $5,000 (the remaining unallocated amount) and cannot go higher

#### Scenario: Allocating one category shrinks others' headroom
- **Given** a $10,000 total with Food at $0 and Health at $0
- **When** the user sets Food to $7,000
- **Then** the Health slider's maximum becomes $3,000

#### Scenario: Sum never exceeds the total
- **Given** any combination of category limits
- **When** the user adjusts any slider
- **Then** the sum of all category limits is always less than or equal to the total budget

### Requirement: Unallocated-budget indicator
The category section MUST display a live indicator of how much of the total budget is allocated versus still available (e.g. "allocated X of Y · Z left to allocate"), updating as sliders move so the user can see the remaining headroom that bounds the sliders.

#### Scenario: Indicator reflects allocation
- **Given** a $10,000 total with $6,500 allocated across categories
- **When** the screen renders
- **Then** the indicator shows $6,500 allocated of $10,000 with $3,500 left to allocate
