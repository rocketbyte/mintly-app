# API Client — Delta

## ADDED Requirements

### Requirement: Monthly-note methods
The api client MUST expose three methods that mirror the backend's `/api/analyses/monthly` surface, plus a `MonthlyAnalysis` type whose fields match the backend contract in camelCase:

- `getLatestMonthlyAnalysis(): Promise<MonthlyAnalysis | null>` — MUST return `null` (not throw) when the server responds with HTTP 204.
- `getMonthlyAnalysis(params: { year: number; month: number }): Promise<MonthlyAnalysis | null>` — MUST return `null` on HTTP 204 and MUST throw an error whose `.status` is `400` when the backend rejects an out-of-range month.
- `runMonthlyAnalysisNow(body?: { year?: number; month?: number }): Promise<{ workflowId: string; runId: string }>` — POSTs to `/api/analyses/monthly/run`; surfaces a `403` error with `.status: 403` when the caller's role is not `owner`/`admin`.

The `MonthlyAnalysis` type MUST include at least `{ id, userId, year, month, currency, inputs: { dailyCount, totals: { income, expenses, net }, balance, budgetSnapshot: BudgetSnapshot | null }, note, status, failureReason?, generatedAt }`, reusing the existing `BudgetSnapshot` type from the daily-analysis types.

#### Scenario: Latest returns null on 204
- **Given** the backend has not yet produced any monthly note for the tenant and responds with HTTP 204
- **When** the caller awaits `getLatestMonthlyAnalysis()`
- **Then** the promise resolves with `null` (no `Error` thrown)

#### Scenario: Out-of-range month surfaces a 400
- **Given** the caller passes `{ year: 2026, month: 13 }`
- **When** they await `getMonthlyAnalysis({ year: 2026, month: 13 })`
- **Then** the promise rejects with an `Error` whose `.status === 400`
