# Dashboard — Delta

## ADDED Requirements

### Requirement: Projected spend and paced daily average
The "Spent this period" card MUST show a **Projected** figure — the period's
projected total at the current daily rate — in place of the previous "Remaining"
stat, sourced from the backend `projectedExpenses`. The card's **Daily avg**
value MUST be coloured by the backend pace `status`: green for `under`, amber for
`near`, red for `over`, and the default/neutral colour for `none` (no budget).
Both the projected figure and the status MUST come from the backend spending-pace
endpoint (honouring the selected period filter) and MUST NOT be recomputed on the
client.

#### Scenario: Over-pace daily average is red
- **Given** the backend pace `status` is `over`
- **When** the card renders
- **Then** the Daily avg value is shown in the red (over) colour and the Projected figure reflects the backend projection

#### Scenario: On-track is green
- **Given** the backend pace `status` is `under`
- **When** the card renders
- **Then** the Daily avg value is shown in green

#### Scenario: No budget is neutral
- **Given** the backend pace `status` is `none`
- **When** the card renders
- **Then** the Daily avg value uses the default colour (no judgment) and Projected is still shown
