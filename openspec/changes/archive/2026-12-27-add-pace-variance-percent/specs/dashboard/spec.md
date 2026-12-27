# Dashboard — Delta

## MODIFIED Requirements

### Requirement: Projected spend and paced daily average
The "Spent this period" card MUST show a **Projected** figure — the projected
month-end **total** spend (projected variable spend at the current daily rate
**plus** the user's fixed-expense total) — in place of the previous "Remaining"
stat, sourced from the backend `projectedExpenses`. The card's **Daily avg**
value MUST be coloured by the backend pace `status` (green `under`, amber `near`,
red `over`, neutral `none`), which reflects the **variable** pace only. The card
header MUST show the backend `variancePct`, placed under the days-left indicator,
as a signed percentage — `+N%` when over the budgeted pace, `−N%` when under, `0%`
on target — coloured the same as the daily-average value, and hidden when
`variancePct` is null. Both the projected figure and the status MUST come from the
backend spending-pace endpoint (honouring the selected period filter) and MUST NOT
be recomputed on the client.

#### Scenario: Over-pace shows a positive variance
- **Given** the backend pace `status` is `over` with `variancePct` 20
- **When** the card renders
- **Then** the header shows "+20%" in the red (over) colour, under the days-left text

#### Scenario: Under-pace shows a negative variance
- **Given** the backend pace `status` is `under` with `variancePct` -15
- **When** the card renders
- **Then** the header shows "−15%" in green

#### Scenario: No budget hides the variance
- **Given** the backend pace `status` is `none` and `variancePct` is null
- **When** the card renders
- **Then** no variance percentage is shown
