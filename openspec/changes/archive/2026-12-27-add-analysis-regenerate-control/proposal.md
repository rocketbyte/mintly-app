# add-analysis-regenerate-control

## Why
The daily insight report is only ever produced by the 04:00 Temporal schedule. If a user opens a report and wants it refreshed (e.g. after adding/correcting transactions), or has no report yet and doesn't want to wait until tomorrow, there is no way to ask for one. The backend already exposes the trigger — `POST /api/analyses/run` starts the **same** `dailyTransactionAnalysisWorkflow` the schedule runs, defaults `analysisDate` to yesterday, overwrites an existing row on persist, is owner/admin-only, and returns `{ workflowId, runId }` — and the client method `runAnalysisNow()` already exists. It is simply not wired to any UI.

This change adds a **Generate / Regenerate** control so the user can produce or refresh a daily report on demand.

## What changes
- `transaction-insights`: ADDED — new frontend capability. A **Regenerate** action on the analysis detail screen re-runs the report's own `analysisDate`; a **Generate** action on the empty insights state runs the default (yesterday). Both call `POST /api/analyses/run` — the exact workflow the schedule triggers.
- `transaction-insights`: ADDED — run lifecycle: busy state, single-flight, poll the read API until the report for that date is `ready`/`failed` (or times out), then refresh the view.
- `transaction-insights`: ADDED — owner/admin gating (the endpoint is 403 for others) and graceful handling.

## Impacted capabilities
- `transaction-insights` (ADDED)

## Cross-repo
- None. The producing endpoint (`POST /api/analyses/run`) and its contract already exist in `mywallet` (`add-daily-financial-analysis-schedule` → "Manual run for debugging"). No backend change is required.

## Out of scope
- A user-picked date / backfill UI (the control targets the report's own day, or yesterday when none exists).
- Changing the server-side overwrite semantics (regenerate intentionally replaces the existing day's row via the existing upsert).
- Monthly note regeneration (a separate `runMonthlyAnalysisNow` already exists; wiring it is not part of this change).
- Realtime push of run completion — this change polls the existing read API.
