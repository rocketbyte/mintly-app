# Dashboard — Delta

## ADDED Requirements

### Requirement: Monthly note card is sourced from the latest monthly analysis
The dashboard's MONTHLY NOTE card MUST render its body from the most-recent `MonthlyAnalysis` for the caller, fetched via `getLatestMonthlyAnalysis()`. The hardcoded placeholder paragraph MUST be removed. When an analysis is present with `status: "ready"`, the card body MUST be the analysis's `note`. The card MUST handle these states distinctly:

- **loading** — a neutral placeholder while the fetch is in flight;
- **empty** (`getLatestMonthlyAnalysis()` resolves to `null`) — friendly copy such as "Your monthly note will appear once this month has activity";
- **failed** (`status: "failed"`) — copy indicating the month's note didn't generate, surfacing `failureReason` subtly;
- **error** (network/client failure) — a non-crashing "couldn't load" state.

The card is display-only in v1 — it MUST NOT be a navigation affordance. Both the mobile renderer (`MobileDashboard.tsx`) and the web renderer (`index.web.tsx`) MUST draw from the same source rather than each keeping its own hardcoded text.

#### Scenario: Ready note renders inline
- **Given** `getLatestMonthlyAnalysis()` resolves to an analysis with `status: "ready"` and `note: "May spend is 6% under plan; groceries down vs April."`
- **When** the MONTHLY NOTE card renders
- **Then** the card body equals `"May spend is 6% under plan; groceries down vs April."` and the card is not pressable

#### Scenario: Empty state before the first note
- **Given** `getLatestMonthlyAnalysis()` resolves to `null`
- **When** the MONTHLY NOTE card renders
- **Then** a friendly empty message is shown and no hardcoded placeholder paragraph appears

#### Scenario: Failed status renders a clear state
- **Given** the latest monthly analysis has `status: "failed"` with `failureReason: "AI gateway timeout"`
- **When** the MONTHLY NOTE card renders
- **Then** the card indicates the monthly note did not generate and does not show a stale paragraph
