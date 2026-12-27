# add-recurring-budget-and-balance

## Why
The budget setup screen today is a dead end: its **Save** button only calls `router.back()` — nothing is persisted. Limits are typed into bare text inputs, the period chips do nothing, and the dashboard derives "remaining" from a hardcoded `3800` default. Users cannot actually set a budget, and what the dashboard shows isn't tied to anything they configured.

This change makes budget configuration real and recurring. The user sets a **manual total budget amount** (the "custom" budget); that amount becomes the **max of every category slider** (min 0). Adjusting any slider or the total **autosaves** through the API, and — because the backend now carries a budget forward — the budget keeps applying every following month until changed. The dashboard's balance glance switches to the **server-computed remaining balance** (`balance = totalBudget − totalSpent`) so web and mobile agree.

Budget data and persistence are managed with **TanStack Query** (`useQuery` for the current budget, `useMutation` for autosave) so the budget screen and the dashboard share one cache and one source of truth, replacing the bespoke Zustand budget slice.

## What changes
- `budget-management`: MODIFIED — the user sets a manual total budget amount that is the **max** of each per-category slider (min 0); lowering the total clamps category limits down. Category limits are slider-driven; the screen renders on both web and mobile.
- `budget-management`: MODIFIED — edits persist **automatically** (no Save click) and the screen **does not show a "Saved" label**; only autosave errors surface inline.
- `budget-management`: MODIFIED — the screen's only navigation control is a **back affordance on the left** that navigates **explicitly to the dashboard** (not browser/router history, which is empty after a reload). The "Done" action is removed.
- `budget-management`: MODIFIED — on mobile the screen is reachable as the **last tab in the bottom tab bar** (replacing the account-menu entry point); web keeps its settings-nav link.
- `budget-management` — the screen loads the current budget on mount via TanStack Query and hydrates controls without clobbering in-progress edits.
- `dashboard`: MODIFIED — the budget glance / balance reads the server-computed `balance` and `totalBudget` from the shared budget query cache (not a client default) and updates immediately after an autosave.

## Impacted capabilities
- `budget-management` (MODIFIED)
- `dashboard` (MODIFIED)

## Cross-repo
- Depends on the `mywallet` producer change `add-recurring-budget-and-balance` (carry-forward resolution + `balance`/`totalBudget`/`isCarriedForward` fields, and the explicit `limitAmount` cap being authoritative and clamping category limits). That side ships first.

## Out of scope
- Weekly / arbitrary date-range budget periods. "Custom" here means a manually-entered total cap for the monthly budget, not a distinct period type.
- Alert-toggle persistence on the screen (the alert switches remain presentational in v1).
- A bespoke native slider dependency — the slider is implemented in-repo so it works identically on iOS, Android, and web.
- Migrating non-budget data (transactions, alerts, dashboard balance) off Zustand — only budget moves to TanStack Query in this change.
