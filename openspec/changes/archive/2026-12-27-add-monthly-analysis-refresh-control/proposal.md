# add-monthly-analysis-refresh-control

## Why
The daily insight got a manual (re)generate action (`add-analysis-regenerate-control`), but: (1) it reads as a text "Regenerate" button, and (2) the **monthly note** card on the dashboard has no manual trigger at all — it only updates from the 04:10 schedule. Users want the same one-tap control for the monthly note, and a consistent, compact **refresh icon** affordance rather than a text button.

The backend already exposes the monthly trigger — `POST /api/analyses/monthly/run` starts the same `monthlyFinancialNoteWorkflow` the schedule runs, defaults to the current month, overwrites the month's row, is owner/admin-only, and returns `{ workflowId, runId }` — and the client method `runMonthlyAnalysisNow()` already exists. It is not wired to any UI.

## What changes
- `transaction-insights`: ADDED — a **refresh icon** in the top-right of the dashboard MONTHLY NOTE card generates/regenerates the current month's analysis via `POST /api/analyses/monthly/run`, with the same lifecycle as the daily control (busy, poll until `ready`/`failed`/timeout, refresh, owner/admin gating).
- `transaction-insights`: ADDED — the (re)generate affordance for both daily and monthly insights is presented as a **refresh icon** (not a labelled text button): top-right of the analysis detail screen and top-right of the insight/monthly cards.

## Impacted capabilities
- `transaction-insights` (ADDED) — builds on `add-analysis-regenerate-control`.

## Cross-repo
- None. Both run endpoints (`/api/analyses/run`, `/api/analyses/monthly/run`) and their contracts already exist in `mywallet`.

## Out of scope
- Per-month picking / backfilling a specific historical month (the control targets the current month, matching the schedule).
- Changing server-side overwrite semantics (monthly regenerate replaces the month's row via the existing upsert).
- A push/realtime completion signal — this polls the existing monthly read API.
