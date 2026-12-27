# add-daily-financial-analysis-schedule

## Why
The dashboard already has a SUGGESTIONS section (`components/dashboard/MobileDashboard.tsx`, `TipsList`) that renders a hardcoded `TIPS` array. The backend is shipping a daily AI analysis that produces a short `summary` (≤200 chars) per day plus a longer `fullSummary` and ranked suggestions. We want the existing SUGGESTIONS cell to render real analysis data — the short summary as the cell body — and tapping a cell to open a detail screen showing the full summary, the inputs the analysis was based on (yesterday's totals, balance, budget snapshot, days remaining), and the suggestion list.

## What changes
- `dashboard`: MODIFIED — the SUGGESTIONS section MUST source its cells from the latest `TransactionAnalysis` (via the api-client) rather than a hardcoded array. Each cell body MUST be the analysis's `summary` (and, when available, the top-ranked suggestion title). Tapping a cell MUST navigate to the analysis detail route. An empty state covers "no analysis yet" (brand-new tenant / pre-04:00). A failed state covers `status: failed`.
- `dashboard`: MODIFIED (second requirement, new) — adds a route `/analysis/[id]` rendering the detail view: header (date + status + period totals), the `fullSummary`, an inputs block (transactions count, income, expenses, net, balance, budget snapshot, days remaining), and the suggestion list ordered urgent → warn → info.
- `api-client`: MODIFIED — adds `getAnalyses({ from?, to?, limit?, offset? })`, `getLatestAnalysis()` (returns `null` on HTTP 204), `getAnalysisById(id)`, `runAnalysisNow({ analysisDate? })`. All return camelCase shapes matching the backend.

## Impacted capabilities
- `dashboard` (MODIFIED)
- `api-client` (MODIFIED)

## Out of scope
- A separate Insights tab. The dashboard's existing SUGGESTIONS cell is the entry point.
- Operator/admin UI for tuning the analysis prompt (handled by backend `/api/pipeline/steps`).
- Push notifications. Analysis-driven alerts are not produced by the backend in v1.
- Editing or dismissing suggestions client-side.

## Cross-repo
Paired with `mywallet/openspec/changes/add-daily-financial-analysis-schedule/`. See `openspec.link.json`. Backend (producer) ships first and must have produced at least one analysis (nightly cycle or `POST /api/analyses/run`) before this side merges so the cell isn't permanently in its empty state.
