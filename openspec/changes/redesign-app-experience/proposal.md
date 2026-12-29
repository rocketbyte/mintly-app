# redesign-app-experience

**Depends on** `restore-friendly-design`: it keeps its blocks, words and rules, and changes the look, the menu and the filters.
Archive that change first; this one modifies the specs it leaves.

## Why
- The green is dark and the page is tinted, so the app looks heavier than the banks and money apps people use daily.
- The same place has two names: Dashboard and Home, Transactions and Activity. Analysis is hidden in a menu on phones, and Plan does not say "budget".
- The filters are a wall of about 30 equal chips in one long sheet, and what was chosen appears in another row with
  another order. Nothing says how many transactions the choice leaves.
- Adding something new starts in a different place for each thing: a transaction, a card, a budget.
- Food and Shopping are almost the same colour, side by side in the donut (difference of 9.5; 15 is the least that is easy to see).

## What changes
- **Look:** white pages, a softer green, one friendly typeface, one family of icons, and a dark mode with its own colours.
- **Menu:** five places with one name each, on phone and desktop: Home, Activity, Spending, Cards, Assistant. Spending joins Analysis and Plan.
- **Add:** one button that asks "What do you want to add?" and leads to an expense, income, card payment, card or budget.
- **Filters:** one bar, always in the same order. Each filter opens a short list that asks one thing and says how many
  transactions it leaves. A table on wide screens.
- **Home:** the same figures in seven blocks instead of nine.

## Impacted capabilities
- `theming-and-layout`, `transactions-list`, `insights-experience` (MODIFIED and ADDED)
- `budget-management` (ADDED)

## Out of scope
- Any change to the server. The month with and without cards, and the interest projection, are in `add-monthly-expenses-view`.
- Store icons and splash image. The name is in `rename-app-to-kualtico`.
- Bank connections, transfers, or anything that moves money.
- A colour that each user can choose.

## Decision for the owner
The spec uses **green**. `pictures/mockups.html` has a switch to see every screen in blue too. Blue only changes the brand
values of design.md, so it can be chosen until task 1.1 starts.
