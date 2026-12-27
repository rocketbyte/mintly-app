# Tasks — daily-insight-refresh-targets-yesterday

## Implementation
- [ ] `lib/period.ts`: add `utcYesterdayDate()` returning `YYYY-MM-DD` for UTC
      yesterday (matches the backend's run default so the run + poll target the
      same unique date).
- [ ] `components/dashboard/MobileDashboard.tsx` (`TipsList.handleGenerate`): run
      with `analysisDate = utcYesterdayDate()`; pass `prevGeneratedAt` only when
      the shown report's `analysisDate` already equals yesterday.

## Already in place (no change needed)
- [x] Backend unique `(userId, analysisDate)` index + upsert-on-rerun.
- [x] `POST /api/analyses/run` accepts `analysisDate` (defaults to yesterday).
- [x] Detail page refresh regenerates the viewed report's date.
- [x] Tapping the dashboard insight navigates to its analysis.

## Verification
- [ ] With a stale latest analysis, dashboard refresh starts a run for yesterday
      and the card updates to yesterday's report.
- [ ] With yesterday already latest, refresh regenerates it in place.
- [ ] Detail page refresh still regenerates only the viewed report's date.
- [ ] Tapping the insight navigates to the analysis detail.
