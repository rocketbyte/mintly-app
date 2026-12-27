# add-credit-cards

**Depends on** `correct-money-calculations`: card costs use its balance rule.

## Why
People pay the minimum, or go over the limit, without seeing what it costs. The app
should answer one question first: *how much do I pay, by when, and how much of it is
interest?*

## What changes
- `credit-cards-experience` (new): a Cards screen with a realistic card, the amount due,
  and a payment choice that shows its split live.
- `dashboard`: one quiet line with the next card payment, and card costs in the balance.
- `transactions-list`: choose the card used, or mark a transaction as a card payment.

## Impacted capabilities
- `credit-cards-experience` (ADDED), `dashboard`, `transactions-list` (ADDED requirements)

## Out of scope
- Paying from the app, scanning a card, card art from the bank.
- A sixth mobile tab: Cards opens from the dashboard and the Plan screen.

## Cross-repo
Paired with `mywallet/openspec/changes/add-credit-cards/`, which owns every calculation.

## Before release (owner)
- Deploy `mywallet` first.
- Signed in, against the running API, check amount due, interest, loans and the cost in the monthly budget.
