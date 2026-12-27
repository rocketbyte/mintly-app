# Budget Management — Delta

## ADDED Requirements

### Requirement: Masked budget shows consumed percentage
The masked Plan view MUST display the consumed percentage next to each progress
bar — the total budget and every category — for a member of a shared wallet whose
budget amounts are hidden (`budgetHidden`). The value MUST be the server-provided
`progressPercent` (spent ÷ budget, 0–100), rounded to a whole number. When the
percentage exceeds 100% (over budget) it MUST be shown in the negative/alert
color; otherwise in the muted text color.

No monetary amount may be revealed by this view: the masked amount indicators
(`•••`) remain, and only the percentage and the bar are shown.

#### Scenario: Guest sees the total budget percentage
- **Given** a member is viewing a shared wallet with hidden budget amounts and the budget is 75% consumed
- **When** the Plan screen renders the total budget
- **Then** the masked amount stays hidden and "75%" is shown beside the total progress bar

#### Scenario: Guest sees per-category percentages
- **Given** the same masked Plan view with a category at 40% consumed
- **When** the category row renders
- **Then** "40%" is shown beside that category's progress bar

#### Scenario: Over-budget percentage is emphasized
- **Given** a category whose `progressPercent` is 120%
- **When** the masked category row renders
- **Then** "120%" is shown in the negative/alert color beside the bar
