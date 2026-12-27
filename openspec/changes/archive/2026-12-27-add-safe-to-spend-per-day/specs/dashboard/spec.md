# Dashboard — Delta

## MODIFIED Requirements

### Requirement: Daily-average target in its explanation
The Daily-avg stat's explanation sheet MUST end with a short, dynamic line of
forward-looking guidance, leading with the amount the user can safely spend per
remaining day (`safeToSpendPerDay`) and emphasising that figure in the positive
(green) colour. When a fixed reserve exists (`reservedForFixed` > 0), the line
MUST add a brief note that that amount is held back for fixed bills still due this
month. When the discretionary budget is used up it MUST say so, and when there is
no budget the line MUST be omitted.

#### Scenario: Safe-per-day is highlighted
- **Given** `safeToSpendPerDay` 1304 with a budget in place
- **When** the user taps the Daily avg stat
- **Then** the explanation shows a short line leading with ~1304/day for the rest of the month, with the per-day figure in the green colour

#### Scenario: Reserve noted briefly
- **Given** a `reservedForFixed` of 6760
- **When** the user taps the Daily avg stat
- **Then** the line adds a brief note that ~6760 is held back for fixed bills still due

#### Scenario: Budget used up
- **Given** `safeToSpendRemaining` is 0
- **When** the user taps the Daily avg stat
- **Then** the explanation says this month's discretionary budget is used up

#### Scenario: Omitted when no budget
- **Given** there is no budget (the values are null)
- **When** the user taps the Daily avg stat
- **Then** the explanation shows without the guidance line
