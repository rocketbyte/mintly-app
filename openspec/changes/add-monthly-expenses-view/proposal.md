# add-monthly-expenses-view

**Depends on** `redesign-app-experience`, which creates Spending and its filters. The server part is in `mywallet`, under the same name, and ships first.

## Why
The app says how much was spent, but not how much of it was outside the cards, what the cards add in interest, or what happens
if they are not paid. Each card shows only its next statement, on its own page.

## What changes
- `insights-experience`: Month, in Spending, starts with the total in three readings: All, Without cards, With interest. Below it, the last
  six months, and what is paid every month.
- `credit-cards-experience`: what paying everything, the minimum or nothing does in 12 months, in a chart and a table.
- `transactions-list`: Paid with offers Without cards and Any card.

## Impacted capabilities
- `insights-experience`, `credit-cards-experience`, `transactions-list` (ADDED)

## Out of scope
- Any calculation in the app. Every figure comes from the server.
- Showing the projection on Home, new alerts, and the assistant.
- Advice on which card to pay first.
