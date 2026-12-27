# Dashboard — Delta

## MODIFIED Requirements

### Requirement: Projected spend and paced daily average
The "Spent this period" card MUST show a **Projected** figure — the projected
month-end **total** spend (projected variable spend at the current daily rate
**plus** the user's fixed-expense total) — in place of the previous "Remaining"
stat, sourced from the backend `projectedExpenses`. The card's **Daily avg**
value MUST be coloured by the backend pace `status` (green `under`, amber `near`,
red `over`, neutral `none`), which reflects the **variable** pace only. Both the
projected figure and the status MUST come from the backend spending-pace endpoint
(honouring the selected period filter) and MUST NOT be recomputed on the client.

#### Scenario: Projected includes fixed costs
- **Given** the backend returns `projectedExpenses` covering projected variable spend plus fixed costs
- **When** the card renders
- **Then** the Projected stat shows that combined total

#### Scenario: Over-pace daily average is red
- **Given** the backend pace `status` is `over`
- **When** the card renders
- **Then** the Daily avg value is shown in the red (over) colour

#### Scenario: No budget is neutral
- **Given** the backend pace `status` is `none`
- **When** the card renders
- **Then** the Daily avg value uses the default colour and Projected is still shown
