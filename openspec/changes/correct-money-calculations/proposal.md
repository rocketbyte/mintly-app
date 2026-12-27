# correct-money-calculations

## Why
The dashboard shows this month's budget balance under every period, so "Last month"
displays today's figure. It also hides the case where income is above the budget.

## What changes
- `dashboard`: the balance matches the selected period and says when it is based on income;
  budget progress appears only for a period inside one month.

## Impacted capabilities
- `dashboard` (ADDED requirements)

## Out of scope
- Any calculation in the client beyond choosing which server figure to show.

## Cross-repo
Paired with `mywallet/openspec/changes/correct-money-calculations/` (producer).

## Before release (owner)
- Deploy `mywallet` first.
- Signed in, against the running API, check the balance, what the chat says is left, and that changing a fixed expense to income clears its mark.
