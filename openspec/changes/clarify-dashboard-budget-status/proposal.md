# clarify-dashboard-budget-status

**Depends on** `add-credit-cards`: both change the dashboard, and that one already includes the
balance and budget bar corrections.

## Why
The dashboard figures are right, but the screen misleads. With a 25,000 budget, 2,000 of
income and 26,000 spent:
- "Balance −1,000" sits above "Income 2,000" and "Expenses 26,000", so it reads as income
  minus expenses, which is −24,000.
- The budget bar is empty at 104%, because it draws only categories with their own limit.
- The monthly note says it needs activity, although the month already has some.
- On mobile, the Gmail card is narrower than the other cards and touches the next one.

## What changes
- `dashboard`: the balance says what it measures, the month's net is shown separately, the
  bar always matches total spending, the empty note tells the truth, and cards line up.

## Impacted capabilities
- `dashboard` (ADDED requirements)

## Out of scope
- Any change to how the server calculates the balance, spending or percentage.
- Which figure is shown for past periods, without a budget, or when budget values are
  hidden: `correct-money-calculations` covers it.

## Cross-repo
None. Every figure needed is already in the API responses.
