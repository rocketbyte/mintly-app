# Transaction Insights — Delta

## ADDED Requirements

### Requirement: Monthly note refresh control
The dashboard MONTHLY NOTE card MUST present a refresh icon in its top-right corner that triggers generate/regenerate of the **current month's** monthly analysis by calling `POST /api/analyses/monthly/run` (the same `monthlyFinancialNoteWorkflow` the schedule runs). After triggering, the app MUST poll the monthly read API until the current month reports `status: "ready"` or `"failed"`, or a bounded timeout elapses, then refresh the card. While in flight the control MUST show progress and MUST NOT allow a second concurrent trigger. On the server the run overwrites the month's row (upsert by `(userId, year, month)`), so the card MUST reflect the regenerated note rather than a duplicate.

#### Scenario: Regenerate the current month's note
- **Given** the monthly note card shows this month's note
- **When** the user taps the refresh icon
- **Then** the app calls `POST /api/analyses/monthly/run`, and once the run completes the card shows the refreshed note

#### Scenario: Generate when the month has no note yet
- **Given** the monthly note card is in its empty state
- **When** the user taps the refresh icon
- **Then** the app triggers a monthly run and, on completion, renders the resulting note (or its failed/empty state)

#### Scenario: Run is still processing at timeout
- **Given** a triggered monthly run that has not completed within the client poll budget
- **When** the budget elapses
- **Then** the control leaves the busy state and informs the user the note is still generating

### Requirement: Refresh affordance is an icon
The (re)generate controls for daily and monthly insights MUST be presented as a **refresh icon** (a circular-arrows glyph), not a labelled text button. The icon MUST appear in the top-right of the analysis detail screen and in the top-right of the dashboard insight and monthly-note cards. While a run is in flight the icon MUST indicate progress (e.g. a spinner in its place) and be non-interactive.

#### Scenario: Daily detail uses the refresh icon
- **Given** a user with permission viewing a daily report
- **When** the detail screen renders
- **Then** the regenerate affordance is a refresh icon in the top-right, not a "Regenerate" text button

### Requirement: Owner/admin gating of the monthly control
The monthly run endpoint is owner/admin-only (HTTP 403 for others). The client MUST only present the monthly refresh icon to users whose role can use it, and MUST handle a 403 gracefully (treat as not-permitted, no raw error).

#### Scenario: Non-owner does not see the monthly refresh icon
- **Given** a signed-in `guest` user
- **When** the monthly note card renders
- **Then** the refresh icon is not shown and no `403` surfaces to them
