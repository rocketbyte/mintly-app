# Dashboard — Delta

## ADDED Requirements

### Requirement: Daily-average target in its explanation
The Daily-avg stat's explanation sheet MUST end with a dynamic, personalised line
stating the maximum daily average the user can sustain while staying "green" (on
track to finish the month within budget). This value MUST be the backend pace
`expectedDailyAverage` (the variable budget ÷ days in the month — equivalently,
the daily-average threshold below which the pace status is `under`). When no
budget is configured (pace status `none`), the line MUST be omitted, since there
is no target to show.

#### Scenario: Target shown when a budget exists
- **Given** the user has a budget and the pace `expectedDailyAverage` is 50
- **When** they tap the Daily avg stat
- **Then** the explanation ends with a line telling them to keep their daily average at or below 50 to stay green

#### Scenario: Omitted when no budget
- **Given** the user has no budget configured (pace status `none`)
- **When** they tap the Daily avg stat
- **Then** the explanation shows without the target line
