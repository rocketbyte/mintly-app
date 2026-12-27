# Tasks — add-analysis-regenerate-control

## Implementation
- [ ] Add a small run-and-poll helper (service or hook) that: calls `runAnalysisNow({ analysisDate? })`, then polls the read API for the targeted day until `status` is `ready`/`failed` or a bounded timeout, returning the outcome. Single-flight (ignore re-entry while busy).
- [ ] Wire a **Regenerate** button onto `app/analysis/[id].tsx` using the viewed report's `analysisDate`. Busy spinner, disabled while running; on `ready` replace the screen's analysis; on `failed` show `failureReason`; on timeout show "still generating".
- [ ] Add a **Generate report** CTA to the dashboard's empty insights state (no `analysisDate` → server defaults to yesterday); refresh the insights surface on completion.
- [ ] Gate the control behind owner/admin role (reuse `useIsAdmin` / `useUserRole` / owner selector). Hide or disable for others; treat a `403` as not-permitted (no raw error).
- [ ] Ensure the regenerated content reflects in any cached/store state the dashboard reads (so the SUGGESTIONS/AiNote cells update too).

## Tests
- [ ] Service test: `runAnalysisNow({ analysisDate })` posts `/analyses/run` with the exact body; no-arg call posts `{}`.
- [ ] Poll helper test: resolves `ready` when the read API returns a ready row for the day; resolves `failed` on a failed row; resolves `timeout` when neither arrives in budget.
- [ ] Gating: the run-and-poll path is not offered/way is blocked for a non-owner role.

## Notes
- Backend is unchanged: `POST /api/analyses/run` already starts `dailyTransactionAnalysisWorkflow`, defaults to yesterday, overwrites the day's row, is owner/admin-only, and returns `{ workflowId, runId }`.
