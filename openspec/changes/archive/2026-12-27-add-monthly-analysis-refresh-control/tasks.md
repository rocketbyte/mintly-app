# Tasks — add-monthly-analysis-refresh-control

## Implementation
- [ ] Add a reusable `RefreshIcon` (circular-arrows SVG, `size`/`color` props).
- [ ] Add `runAndPollMonthly()` to the analysis service: trigger `runMonthlyAnalysisNow({ year?, month? })`, poll `getLatestMonthlyAnalysis()` until the row is newer than `prevGeneratedAt` and `ready`/`failed`, or timeout. Discriminated outcome; injectable `sleep`.
- [ ] Add `useMonthlyAnalysisRunner` hook (single-flight, `running`/`outcome`).
- [ ] Give `useLatestMonthlyAnalysis` a `reload()` (mirror the daily hook).
- [ ] Dashboard MONTHLY NOTE card (`AiNote`): refresh icon top-right (owner/admin only); on tap run+poll, reload the card on `ready`/`failed`, show a short notice on `timeout`/`forbidden`/`error`; spinner while running.
- [ ] Swap the daily detail-screen "Regenerate" text for the `RefreshIcon` (same handler).
- [ ] Swap the dashboard daily-insight "Generate now" text for the `RefreshIcon`.

## Tests
- [ ] `runAndPollMonthly`: posts the right body; resolves `ready`/`failed`; `prevGeneratedAt` freshness guard; `403`→`forbidden`; timeout.

## Notes
- Backend unchanged: `POST /api/analyses/monthly/run` already starts `monthlyFinancialNoteWorkflow`, defaults to the current month, overwrites the month's row, is owner/admin-only, returns `{ workflowId, runId }`; `runMonthlyAnalysisNow()` already exists.
