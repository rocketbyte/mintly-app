# constrain-category-budgets-to-total

## Why
On the budget settings screen each category slider currently ranges from `0` to the **full** total budget. That lets the user allocate more across categories than the total budget allows — e.g. with a $10,000 total they could set Food $8,000 and Health $8,000, a $16,000 allocation against a $10,000 cap. The per-category limits should never sum to more than the total.

This change makes each category slider stop at the **remaining unallocated budget**: a category's max is `total − (sum of every other category's limit)`. So if $5,000 of the total is still unallocated, the Health slider can only rise until Health consumes that $5,000, and never past it. Dragging a slider can never push the combined allocation over the total.

## What changes
- `budget-management`: ADDED — each category slider's maximum MUST be the remaining headroom (`total − sum of other categories`), not the full total. The sum of all category limits MUST never exceed the total budget. A live "allocated / total" indicator MUST show how much of the budget is still unallocated.

## Impacted capabilities
- `budget-management` (MODIFIED behavior of the per-category slider bound introduced in `add-recurring-budget-and-balance`)

## Cross-repo
- Frontend-only. The backend already clamps each category limit to `[0, cap]`; because the client now guarantees the sum invariant, no contract change is required. (A server-side `sum ≤ totalBudget` rejection could be added later as a defensive follow-up but is out of scope here.)

## Out of scope
- Redistributing/scaling existing category limits when the user lowers the total below the current allocation — that interaction keeps the existing per-category clamp to the total.
- Any backend validation change.
