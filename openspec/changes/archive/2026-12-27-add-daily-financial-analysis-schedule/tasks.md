# Tasks — add-daily-financial-analysis-schedule

## Implementation
- [x] Add a `TransactionAnalysis` type mirroring the backend shape (`summary`, `fullSummary`, `inputs.budgetSnapshot.daysRemainingInPeriod`, `suggestions[]` with `urgency`, `status`, `failureReason?`, `modelMeta`, `generatedAt`, `analysisDate`).
- [x] Add api-client methods: `getAnalyses({ from?, to?, limit?, offset? })`, `getLatestAnalysis()` returning `null` on 204, `getAnalysisById(id)`, `runAnalysisNow({ analysisDate? })`.
- [x] Replace the hardcoded `TIPS` array in `components/dashboard/MobileDashboard.tsx` with a hook that fetches the latest analysis and surfaces `{ summary, topSuggestion?, status }` for rendering.
- [x] Update `TipsList` so each cell displays the analysis `summary` as the body. Wire `onPress` to navigate to `/analysis/[id]` using the analysis id. Preserve the existing `›` affordance, icon, and card styling.
- [x] Handle the empty state in the SUGGESTIONS section: when `getLatestAnalysis()` resolves to `null`, render a single cell with copy like "Your first daily insight will appear after 4 AM" and no chevron.
- [x] Handle the failed state: when the latest analysis has `status: "failed"`, render a single cell indicating today's analysis didn't complete, with `failureReason` shown subtly; cell is non-navigable.
- [x] Add the detail route file (e.g. `app/analysis/[id].tsx`): fetches the analysis by id, renders header (date, status), full summary, inputs block (transactions count, income, expenses, net, balance, budget snapshot if present, days remaining), and the suggestion list ordered urgent → warn → info. Show a clear back affordance.
- [x] Cross-tenant or unknown id MUST render a "Not found" state — do not crash.

## Tests
- [ ] Component test on the dashboard SUGGESTIONS section: with a fixture `getLatestAnalysis()` returning a populated analysis, the cell renders `summary` verbatim and `onPress` navigates to `/analysis/<id>`.
- [ ] Component test for the empty state: when `getLatestAnalysis()` returns `null`, the empty-state cell renders and is not pressable.
- [ ] Component test for the failed state: cell shows "didn't complete" text and is not pressable.
- [ ] Component test for `/analysis/[id]`: with a fixture analysis, the screen renders fullSummary, inputs block, and suggestions in the documented order.
- [ ] Manual smoke after backend deploy: open the app, confirm the SUGGESTIONS cell shows today's summary; tap, confirm the detail screen renders correctly.

## Cross-repo handoff
- [ ] Wait for the backend deploy + at least one successful nightly cycle (or `POST /api/analyses/run`) before merging.
- [ ] Ensure the sibling change is deployable (or feature-flagged) before merging this side.
- [ ] Archive both change folders the same day.
