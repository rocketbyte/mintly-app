# Tasks — redesign-app-experience

Read design.md and open `pictures/mockups.html` first. After each phase draw the changed screens with `e2e/screens.mjs`, in light
and dark, at 320, 390 and 1280 px, and compare them with the pictures before ticking. Change existing checks when behaviour changes.

## 0. Before starting
- [ ] 0.1 `restore-friendly-design` is committed and archived; start a new branch from there
- [ ] 0.2 The owner has confirmed green or blue

## 1. Look
- [ ] 1.1 Tokens for both themes; the contrast test covers `onAccent` per theme, text on `mint`, and tile icons
- [ ] 1.2 Category colours for both themes, with the tile made from one colour; remove the hand-written tints
- [ ] 1.3 Figtree in place of Inter, the text sizes, and the function that fits long amounts
- [ ] 1.4 Lucide paths in the icon set, the soft fill, and the licence text; remove icons that nothing uses
- [ ] 1.5 Card, ListRow, Button, Field, Segmented, Sheet and Status with the new shape; a checkbox row and a floating menu as primitives

## 2. Getting around
- [ ] 2.1 The five places in the one list of destinations, with the same name on phone and desktop
- [ ] 2.2 Spending with its two tabs over `/analysis` and `/budget`; unsaved budget changes ask when changing tab
- [ ] 2.3 Add: the question, its five choices, and what is left out for members, without cards, or with a budget
- [ ] 2.4 Theme and sign out in Settings on desktop; the one-time line about the move of Plan

## 3. Filters
- [ ] 3.1 The bar: fixed order, words of each state, Clear, and the line of the result; remove the row of removable chips
- [ ] 3.2 One question per filter: sheet on phones, menu on desktop, keyboard and screen reader
- [ ] 3.3 Category rows with amounts, and the count on the button, with a test that a late answer does not replace a newer one
- [ ] 3.4 All filters as a list of rows; remove the old sheet
- [ ] 3.5 Table from 1024 px, with order from its headings

## 4. Screens
- [ ] 4.1 Home in its blocks, on phone and desktop
- [ ] 4.2 Spending, Month and Budget
- [ ] 4.3 Cards and the page of a card
- [ ] 4.4 Forms of transaction, card, loan and payment
- [ ] 4.5 Assistant, Alerts, reports, Settings, sign-in and introduction
- [ ] 4.6 Words in English and Spanish: the five places, "Every month", "To pay soon", and the filters

## 5. Finish
- [ ] 5.1 Every feature of the table in `restore-friendly-design`/design.md still has its place, on phone and desktop
- [ ] 5.2 Remove tokens, components and texts that nothing uses; entry size under its limit
- [ ] 5.3 Someone who has not seen the design finds, without help: last month's groceries, where to add a card, and what is left of the budget. Write what they missed in `follow-ups.md`
- [ ] 5.4 Pictures of the result beside the mockups
