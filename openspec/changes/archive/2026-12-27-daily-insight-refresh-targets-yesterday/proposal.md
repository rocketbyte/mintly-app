# daily-insight-refresh-targets-yesterday

## Why
The dashboard's daily-insight card and the analysis detail page both have a
refresh control, but they should mean different things:

- The **detail page** refresh regenerates the report you are looking at — for
  *that report's* date. (Already correct.)
- The **dashboard** refresh currently regenerates whatever day the latest report
  happens to be (`current.analysisDate`). If the newest report is several days
  old, pressing refresh on the dashboard re-runs that old day instead of catching
  the dashboard up to the day the nightly schedule targets.

A daily analysis is unique per date (the backend enforces a unique
`(userId, analysisDate)` index and upserts on re-run), and the dashboard always
shows the *latest* one. So the dashboard's refresh should always run **the date
before today** (yesterday) — the schedule's target — producing/replacing that
day's unique report, which then becomes the latest shown. Tapping the card (its
suggestion) navigates to that analysis, and the detail page's own refresh keeps
regenerating that report's date.

## What changes
- `dashboard` (ADDED): specify the daily-insight card's behavior —
  - Its refresh MUST run the daily analysis for **yesterday** (date before today),
    independent of which day the currently shown report is for.
  - It MUST reuse the existing date-parameterized run (`POST /api/analyses/run`
    with `analysisDate`), not a separate run path, and surface a spinner while the
    run + poll is in flight.
  - Tapping the card MUST navigate to that analysis's detail screen.
- Frontend code: the dashboard insight refresh passes `analysisDate = yesterday
  (UTC)` and only guards staleness (`prevGeneratedAt`) when the shown report is
  already yesterday's.

## Impacted capabilities
- `dashboard` (ADDED daily-insight requirements)

## Out of scope
- Backend changes. Uniqueness-by-date, idempotent upsert on re-run, and the
  date-parameterized `/analyses/run` endpoint already exist — this change reuses
  them. No new endpoint is added (per the backend's change policy, a redundant
  endpoint would be out of scope).
- The detail page refresh (already regenerates the viewed report's date).
- Monthly note behavior.

## Cross-repo
Frontend-only. Relies on the existing backend `/api/analyses/run` contract; no
backend delta required.
