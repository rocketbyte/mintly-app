# Tasks — restore-friendly-design

Read design.md and look at `pictures/` first. After each phase, look at the changed screens with
the existing `e2e/screens.mjs`, in light and dark, at 320, 390 and 1280 px, and correct what looks cold,
crowded or generated before ticking. Change existing checks when the behaviour changes; add one only
for the rules named here.

## 1. Look
- [x] 1.1 Tokens: `accentSoft`, `mint`, `mintEdge`, shape, padding and shadow, in both themes
- [x] 1.2 Card, ListRow, Button, EmptyState and Notice follow "Look" in design.md
- [x] 1.3 The mint leaf in the icon set; it replaces the star in the logo, assistant and web favicon
- [x] 1.4 Category tiles in their colours, in both themes
- [x] 1.5 Red: one mark per block at most, no ordinary expense in red

## 2. Getting around
- [x] 2.1 One list of destinations for sidebar, bottom bar and menu
- [x] 2.2 Bottom bar: Home, Activity, Cards, Plan, Mintly; `/cards` as a section with the same address
- [x] 2.3 Round Add button on Home, Activity and Cards, never over a row or the keyboard
- [x] 2.4 Menu from the profile picture: Analysis, Alerts, Settings, theme, sign out

## 3. Dashboard
- [x] 3.1 Period on Home, shared with Analysis and desktop
- [x] 3.2 One function that turns the categories into slices, with a test: more than five, under 3%, one, none, and parts that add up to the total
- [x] 3.3 Donut with selection and legend, on Home, desktop and Analysis
- [x] 3.4 Spent: bar by category, daily allowance, and the three figures with their explanations
- [x] 3.5 Balance, and the line for a payment that is late or near
- [x] 3.6 Mintly's note in its place, with Read all, Ask about this and write again
- [x] 3.7 Suggestions from the latest report, in all their states
- [x] 3.8 Coming up, what changed and latest; no amount twice
- [x] 3.9 Desktop arrangement with the same blocks; Analysis and Cards in two columns
- [x] 3.10 Daily chart in the soft style

## 4. Plan
- [x] 4.1 Slider primitive: touch, mouse, keyboard and screen reader
- [x] 4.2 Budget and limits edited in place, exact entry, usual amount, folded categories
- [x] 4.3 Undo and Save bar, question before leaving with changes; remove `BudgetSheet`

## 5. The other screens
- [x] 5.1 Cards: the drawn card first, then what to pay
- [x] 5.2 Activity: one card per day, quiet totals
- [x] 5.3 Mintly: greeting, questions of the month, and a question brought from the note
- [x] 5.4 Alerts, reports, Settings, sign-in and introduction
- [x] 5.5 Copy in English and Spanish as in "Words"

## 6. Finish
- [x] 6.1 Go through the table of features in design.md on a phone and on desktop; nothing that worked before is missing
- [x] 6.2 Go through "Do not use" on every screen
- [x] 6.3 Remove components, styles, icons and texts that nothing uses
- [x] 6.4 A fresh reader compares every screen with `pictures/` and design.md; correct what they find
- [x] 6.5 Pictures of the result in `pictures/`, beside the previous ones, and open points in `follow-ups.md`
