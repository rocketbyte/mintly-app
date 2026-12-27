# Dashboard — Delta

## ADDED Requirements

### Requirement: Category donut center shows budget percentage
The category donut's center MUST show the percentage of budget consumed for the
selected period instead of the total spent amount, whenever a budget exists. The
percentage MUST be the dashboard's budget-fill value (which falls back to the
server-computed progress percent for members whose budget amounts are masked, so
no amount is revealed), rounded to a whole number. The percentage MUST carry a
short caption (e.g. "BUDGET") so it reads as a percentage *of the budget*; no
other descriptive text is shown. When the percentage exceeds 100% (over budget)
it MUST be shown in the negative/alert color. When no budget exists for the
period, the donut center MUST fall back to showing the total spent amount
(without the caption).

#### Scenario: Budget exists
- **Given** the selected period has a budget that is 68% consumed
- **When** the category donut renders
- **Then** its center shows "68%" with a short "BUDGET" caption, not the total spent amount

#### Scenario: Over budget
- **Given** the selected period's budget is 120% consumed
- **When** the category donut renders
- **Then** its center shows "120%" in the negative/alert color

#### Scenario: No budget configured
- **Given** the selected period has no budget
- **When** the category donut renders
- **Then** its center falls back to showing the total spent amount
