# remove-frontend-dummy-data

## Why
A first-time user (no transactions, no budget) should see a clean zero state, but the frontend currently fabricates non-zero values so the dashboard looks "populated" in a demo:

- `useDashboardData` falls back to a hardcoded `DEFAULT_BUDGET_LIMIT = 3800` when no budget exists, so the budget glance shows a $3,800 cap and "$3,800 left" the user never set.
- Daily average is divided by a hardcoded `DEFAULT_DAYS_ELAPSED = 18`, and "days left" is a hardcoded `DEFAULT_DAYS_LEFT = 12`, regardless of the real date.
- Both dashboards show a fabricated pace figure (`+4%` / `+4% vs March`) that isn't derived from any data.

These make a brand-new account look like it already has activity. The backend already returns real zeros for a new user (balance `credits/debits/net = 0`, `GET /api/budgets/current` → `null`), so the frontend MUST simply render those zeros instead of inventing defaults.

## What changes
- `dashboard`: MODIFIED — all aggregate values MUST come from backend data with no fabricated fallbacks. When no budget is set the budget cap, remaining, and percentage MUST be 0 (and the existing "set a budget" CTA shows). Daily average MUST divide by the real number of days elapsed in the current month (and is 0 when nothing is spent); "days left" MUST be derived from the real calendar.
- `dashboard`: MODIFIED — the fabricated pace indicator (`+4%`) MUST be removed from the mobile and web dashboards (a real, data-derived pace is out of scope for now).

## Impacted capabilities
- `dashboard` (MODIFIED)

## Cross-repo
- Frontend-only. No backend change: the backend already returns zero aggregates and a null budget for a new user. This change only removes the client-side defaults that masked those zeros.

## Out of scope
- A real, history-based "pace vs last period" metric (removed here, not replaced).
- Pre-auth marketing copy on the sign-in brand panel (illustrative, not user data).
- The budget screen's presentational alert toggles (already tracked as non-persisted in `budget-management`).
