# API Client — Delta

## ADDED Requirements

### Requirement: Transaction-analysis methods
The api client MUST expose four methods that mirror the backend's `/api/analyses` surface:

- `getAnalyses(params?: { from?: string; to?: string; limit?: number; offset?: number }): Promise<{ analyses: TransactionAnalysis[]; pagination: { total: number; limit: number; offset: number } }>`
- `getLatestAnalysis(): Promise<TransactionAnalysis | null>` — MUST return `null` (not throw) when the server responds with HTTP 204.
- `getAnalysisById(id: string): Promise<TransactionAnalysis>` — MUST throw an error whose `.status` is `404` on cross-tenant/unknown ids, so callers can render a "Not found" state.
- `runAnalysisNow(body?: { analysisDate?: string }): Promise<{ workflowId: string; runId: string }>` — POSTs to `/api/analyses/run`; surfaces a 403 error with `.status: 403` when the caller's role is not `owner`/`admin`.

All request bodies and response shapes MUST use camelCase field names matching the backend contract.

#### Scenario: Latest returns null on 204
- **Given** the backend has not yet produced any analysis for the tenant and responds with HTTP 204
- **When** the caller awaits `getLatestAnalysis()`
- **Then** the promise resolves with `null` (no `Error` thrown)

#### Scenario: Unknown id surfaces a 404
- **Given** the caller passes an id that doesn't belong to the tenant
- **When** they await `getAnalysisById("nope")`
- **Then** the promise rejects with an `Error` whose `.status === 404`
