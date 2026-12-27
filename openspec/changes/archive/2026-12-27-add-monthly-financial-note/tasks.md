# Tasks — add-monthly-financial-note

## Implementation
- [x] Add a `MonthlyAnalysis` type in `types/analysis.types.ts` reusing the existing `BudgetSnapshot` type: `{ id, userId, year, month, currency, inputs: { dailyCount, totals: { income, expenses, net }, balance, budgetSnapshot: BudgetSnapshot | null }, note, status: AnalysisStatus, failureReason?, generatedAt }`.
- [x] Add service functions in `services/analysis.service.ts`: `getLatestMonthlyAnalysis()` (uses `apiClient.getNullable` → returns `null` on 204), `getMonthlyAnalysis({ year, month })` (returns `null` on 204, throws `.status===400` on bad month via `getNullable`), `runMonthlyAnalysisNow(body?)`. Maps the `{ analysis }` envelope as the daily methods do.
- [x] Add a `useLatestMonthlyAnalysis()` hook mirroring `use-latest-analysis.ts` (loading / empty / ready / failed / error states).
- [x] Replace the hardcoded body in the `AiNote` (MONTHLY NOTE) component in `components/dashboard/MobileDashboard.tsx` with state driven by `useLatestMonthlyAnalysis()`. Kept the existing card chrome (header dot + "MONTHLY NOTE" label + `aiBody` styling).
- [x] Apply the same change to the `AiNote` renderer in `app/(tabs)/index.web.tsx`; both share the hook. Dropped the stale hardcoded "Flag Equinox" action, kept "Ask Mintly".
- [x] The card body is display-only (no navigation on the note itself) in v1.

## Tests
- [x] Service/api-client tests (`services/__tests__/analysis.service.test.ts`, run via `npm test`): `getLatestMonthlyAnalysis()` returns `null` on 204 and unwraps the `{ analysis }` envelope; `getMonthlyAnalysis` returns `null` on 204, builds the `?year&month` query, and propagates a `.status === 400` error; `runMonthlyAnalysisNow` POSTs to `/analyses/monthly/run` with the body. (Added `tsx` + a `test` script to the repo, which previously had no test runner.)
- [ ] Hook test for `useLatestMonthlyAnalysis` (204→empty / ready / failed / error). _Deferred — needs a React renderer (`@testing-library/react-native` / jest-expo), a larger setup than this change warrants; the underlying data behaviour is covered by the service tests above._
- [ ] Render test for `AiNote` (ready/empty/failed states). _Deferred — same reason._

## Cross-repo handoff
- [ ] Backend (`mywallet/add-monthly-financial-note`) deployed and at least one monthly note produced before merging this side.
- [ ] Archive both change folders the same day.
