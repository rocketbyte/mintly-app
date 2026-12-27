# Transaction Insights — Delta

## ADDED Requirements

### Requirement: Regenerate control on the analysis detail screen
The analysis detail screen MUST present a **Regenerate** action. Activating it MUST call `POST /api/analyses/run` with `{ analysisDate }` set to the **analysisDate of the report currently being viewed** — the same `dailyTransactionAnalysisWorkflow` the nightly schedule triggers — so the report is recomputed for its own day. On success the server overwrites that day's row (upsert by `(userId, analysisDate)`), and the screen MUST reflect the regenerated content rather than appending a duplicate.

#### Scenario: Regenerate the viewed day
- **Given** the user is viewing the analysis for `2026-06-03`
- **When** they tap Regenerate
- **Then** the app calls `POST /api/analyses/run` with `{ analysisDate: "2026-06-03" }` and, once the run completes, the screen shows the refreshed summary, full summary, and suggestions for `2026-06-03`

### Requirement: Generate action when no report exists
When the user has no daily analysis yet (the empty insights state on the dashboard), the app MUST offer a **Generate report** action that calls `POST /api/analyses/run` with no `analysisDate`, letting the server default to yesterday in the tenant timezone. Once the run completes the insights surface MUST show the new report (or an empty/failed state) without requiring an app restart.

#### Scenario: First-time generation
- **Given** a user who has never had a daily analysis
- **When** they tap "Generate report" on the empty insights state
- **Then** the app calls `POST /api/analyses/run` with an empty body and, on completion, renders the resulting report or its failed state

### Requirement: Run lifecycle — single-flight, poll, refresh
While a run is in flight the control MUST show a busy state and MUST NOT allow a second concurrent trigger. After triggering, the app MUST poll the read API (e.g. `GET /api/analyses/latest` or the by-date / by-id read) until the report for the targeted day reports `status: "ready"` or `status: "failed"`, or a bounded timeout elapses. On `ready` it MUST refresh the displayed report; on `failed` it MUST surface the `failureReason`; on timeout it MUST exit the busy state and inform the user the run is still processing.

#### Scenario: Polling to completion
- **Given** a regenerate request was accepted (`202` with `{ workflowId, runId }`)
- **When** the workflow finishes and persists a `ready` row
- **Then** the next poll observes `status: "ready"` and the screen updates to the new content and leaves the busy state

#### Scenario: Run fails
- **Given** a triggered run whose persisted row ends `status: "failed"`
- **When** polling observes the failed row
- **Then** the screen exits the busy state and shows the `failureReason` instead of stale content

#### Scenario: Run is still processing at timeout
- **Given** a triggered run that has not completed within the client poll budget
- **When** the budget elapses
- **Then** the control leaves the busy state and tells the user the report is still generating and will appear shortly

### Requirement: Owner/admin gating
The `POST /api/analyses/run` endpoint is restricted to `owner` and `admin` roles (others receive HTTP 403). The client MUST only present the Generate/Regenerate control to users whose role can use it, and MUST handle a 403 gracefully (treat as not-permitted, not a crash or raw error toast).

#### Scenario: Non-owner does not see the control
- **Given** a signed-in `member` (non-owner, non-admin)
- **When** they view the analysis detail screen
- **Then** the Regenerate control is hidden or disabled, and no `403` error surfaces to them
