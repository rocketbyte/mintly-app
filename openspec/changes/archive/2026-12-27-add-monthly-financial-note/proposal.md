# add-monthly-financial-note

## Why
The dashboard's MONTHLY NOTE card (`AiNote` in `components/dashboard/MobileDashboard.tsx` and `app/(tabs)/index.web.tsx`) renders a hardcoded sentence ("You're running 4% over pace…"). The backend is shipping a daily-refreshed monthly note — one short AI paragraph (≤320 chars) summarizing how the current calendar month is tracking, derived from the daily analyses. We want the card to render that real `note`, with proper loading / empty / failed states, instead of the placeholder copy.

## What changes
- `dashboard`: ADDED — the MONTHLY NOTE card MUST source its body from the latest `MonthlyAnalysis` (via the api-client) rather than hardcoded text. It MUST handle loading, empty ("no note yet"), failed (`status: failed`), and error states, mirroring how the SUGGESTIONS section already consumes the daily analysis. The card is display-only in v1 (no detail navigation). Both the mobile and web `AiNote` renderers MUST use the shared source.
- `api-client`: MODIFIED — adds `getLatestMonthlyAnalysis()` (returns `null` on HTTP 204), `getMonthlyAnalysis({ year, month })`, and `runMonthlyAnalysisNow({ year?, month? })`, plus a `MonthlyAnalysis` type. All return camelCase shapes matching the backend.

## Impacted capabilities
- `dashboard` (ADDED)
- `api-client` (MODIFIED)

## Out of scope
- A monthly detail screen. The backend produces only a single short `note` in v1; the card shows it inline with no `/analysis` style detail route.
- Editing or regenerating the note from the client (the `runMonthlyAnalysisNow` method exists for debugging/admin, not a primary UI affordance).
- Changing the SUGGESTIONS section, which continues to consume the daily analysis.
- Push notifications.

## Cross-repo
Paired with `mywallet/openspec/changes/add-monthly-financial-note/`. See `openspec.link.json`. Backend (producer) ships first and must have produced at least one monthly note (nightly cycle or `POST /api/analyses/monthly/run`) before this side merges so the card isn't permanently in its empty state.
