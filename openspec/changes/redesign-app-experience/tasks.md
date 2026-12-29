# Tasks — redesign-app-experience

Read design.md and open `pictures/mockups.html` first. After each phase draw the changed screens with `e2e/screens.mjs`, in light
and dark, at 320, 390 and 1280 px, and compare them with the pictures before ticking. Change existing checks when behaviour changes.

## 0. Before starting
- [ ] 0.1 `restore-friendly-design` is committed and archived; start a new branch from there
- [ ] 0.2 The owner has confirmed green or blue

## 1. Look
- [x] 1.1 Tokens for both themes; the contrast test covers `onAccent` per theme, text on `mint`, and tile icons
- [x] 1.2 Category colours for both themes, with the tile made from one colour; remove the hand-written tints
- [x] 1.3 Figtree in place of Inter, the text sizes, and the function that fits long amounts
- [x] 1.4 Lucide paths in the icon set, the soft fill, and the licence text; remove icons that nothing uses
- [x] 1.5 Card, ListRow, Button, Field, Segmented, Sheet and Status with the new shape; a checkbox row and a floating menu as primitives

## 2. Getting around
- [x] 2.1 The five places in the one list of destinations, with the same name on phone and desktop
- [x] 2.2 Spending with its two tabs over `/analysis` and `/budget`; unsaved budget changes ask when changing tab
- [x] 2.3 Add: the question, its five choices, and what is left out for members, without cards, or with a budget
- [x] 2.4 Theme and sign out in Settings on desktop; the one-time line about the move of Plan

## 3. Filters
- [x] 3.1 The bar: fixed order, words of each state, Clear, and the line of the result; remove the row of removable chips
- [x] 3.2 One question per filter: sheet on phones, menu on desktop, keyboard and screen reader
- [x] 3.3 Category rows with amounts, and the count on the button, with a test that a late answer does not replace a newer one
- [x] 3.4 All filters as a list of rows; remove the old sheet
- [x] 3.5 Table from 1024 px, with order from its headings

## 4. Screens
- [x] 4.1 Home in its blocks, on phone and desktop
- [x] 4.2 Spending, Month and Budget
- [x] 4.3 Cards and the page of a card
- [x] 4.4 Forms of transaction, card, loan and payment
- [x] 4.5 Assistant, Alerts, reports, Settings, sign-in and introduction
- [x] 4.6 Words in English and Spanish: the five places, "Every month", "To pay soon", and the filters

## 5. Finish
- [x] 5.1 Every feature of the table in `restore-friendly-design`/design.md still has its place, on phone and desktop
- [x] 5.2 Remove tokens, components and texts that nothing uses; entry size under its limit
- [x] 5.3 Someone who has not seen the design finds, without help: last month's groceries, where to add a card, and what is left of the budget. Write what they missed in `follow-ups.md` (done by an AI agent working from pictures; repeat it with a person)
- [x] 5.4 Pictures of the result beside the mockups
