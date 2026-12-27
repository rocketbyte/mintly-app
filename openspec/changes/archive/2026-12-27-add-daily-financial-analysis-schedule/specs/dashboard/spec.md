# Dashboard — Delta

## ADDED Requirements

### Requirement: SUGGESTIONS section is sourced from the latest analysis
The dashboard's SUGGESTIONS section MUST source its content from the most-recent `TransactionAnalysis` for the caller, fetched via `getLatestAnalysis()`. The hardcoded list previously used MUST be removed. Each rendered cell MUST display the analysis's short `summary` as the cell body. When the latest analysis includes one or more `suggestions`, the cell title MUST be the top-ranked suggestion's `title` (ordered urgent → warn → info), else the cell title MUST be a fixed string such as "Today's insight". Tapping a cell MUST navigate to the analysis detail route `/analysis/<id>` using the analysis's id.

#### Scenario: Cell renders short summary and navigates on tap
- **Given** `getLatestAnalysis()` resolves to an analysis with `id: "A1"`, `summary: "Dining spend up 40% vs avg"`, and a suggestion `{ title: "Cap dining at $50/wk", urgency: "warn" }`
- **When** the dashboard renders and the user taps the cell
- **Then** the cell body equals `"Dining spend up 40% vs avg"`, the cell title equals `"Cap dining at $50/wk"`, and the tap navigates to `/analysis/A1`

#### Scenario: Empty state before first nightly run
- **Given** `getLatestAnalysis()` resolves to `null`
- **When** the SUGGESTIONS section renders
- **Then** a single non-pressable cell is shown with copy like "Your first daily insight will appear after 4 AM" and no chevron affordance

#### Scenario: Failed status renders a clear state
- **Given** the latest analysis has `status: "failed"` with `failureReason: "AI gateway timeout"`
- **When** the SUGGESTIONS section renders
- **Then** a single non-pressable cell is shown indicating today's analysis did not complete and surfaces the `failureReason` subtly

### Requirement: Analysis detail route
The app MUST expose a route `/analysis/<id>` rendering the full detail of one `TransactionAnalysis`. The screen MUST render, in this order: a header (the analysis's `analysisDate` and `status`); the `fullSummary` (markdown allowed); an "Inputs" block containing transaction count, income/expenses/net totals, balance, and — when `budgetSnapshot` is non-null — total budget, total spent, percent used, and days remaining in period; the suggestion list ordered urgent → warn → info, with each suggestion's title and body shown.

Cross-tenant or unknown ids MUST render a "Not found" state rather than crashing. The screen MUST expose a clear back affordance returning to the dashboard.

#### Scenario: Detail shows everything from the analysis
- **Given** a `TransactionAnalysis` with `fullSummary: "..."`, `inputs.totals: { income: 0, expenses: 120, net: -120 }`, `inputs.budgetSnapshot: { totalBudget: 1500, totalSpent: 900, percentUsed: 60, daysRemainingInPeriod: 12 }`, and three suggestions
- **When** the user opens `/analysis/<id>`
- **Then** the fullSummary text, the inputs block (income $0, expenses $120, net -$120, budget $1500, spent $900, 60%, 12 days left), and the three suggestions appear in urgent→warn→info order

#### Scenario: Detail handles missing budget gracefully
- **Given** the analysis's `inputs.budgetSnapshot` is `null`
- **When** the detail screen renders
- **Then** the inputs block shows totals + balance and omits the budget rows entirely (no "—" or "0" placeholders)

#### Scenario: Unknown id renders not-found
- **Given** the user navigates to `/analysis/does-not-exist`
- **When** the api-client returns HTTP 404
- **Then** the screen renders a "Not found" state with a back action and does NOT crash
