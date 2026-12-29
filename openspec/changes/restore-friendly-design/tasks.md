# Tasks — restore-friendly-design

Read design.md and look at `pictures/` first. After each phase, look at the changed screens with
the existing `e2e/screens.mjs`, in light and dark, at 320, 390 and 1280 px, and correct what looks cold,
crowded or generated before ticking. Change existing checks when the behaviour changes; add one only
for the rules named here.

## 1. Look
- [ ] 1.1 Tokens: `accentSoft`, `mint`, `mintEdge`, shape, padding and shadow, in both themes
- [ ] 1.2 Card, ListRow, Button, EmptyState and Notice follow "Look" in design.md
- [ ] 1.3 The mint leaf in the icon set; it replaces the star in the logo, assistant and web favicon
- [ ] 1.4 Category tiles in their colours, in both themes
- [ ] 1.5 Red: one mark per block at most, no ordinary expense in red

## 2. Getting around
- [ ] 2.1 One list of destinations for sidebar, bottom bar and menu
- [ ] 2.2 Bottom bar: Home, Activity, Cards, Plan, Mintly; `/cards` as a section with the same address
- [ ] 2.3 Round Add button on Home, Activity and Cards, never over a row or the keyboard
- [ ] 2.4 Menu from the profile picture: Analysis, Alerts, Settings, theme, sign out

## 3. Dashboard
- [ ] 3.1 Period on Home, shared with Analysis and desktop
- [ ] 3.2 One function that turns the categories into slices, with a test: more than five, under 3%, one, none, and parts that add up to the total
- [ ] 3.3 Donut with selection and legend, on Home, desktop and Analysis
- [ ] 3.4 Spent: bar by category, daily allowance, and the three figures with their explanations
- [ ] 3.5 Balance, and the line for a payment that is late or near
- [ ] 3.6 Mintly's note in its place, with Read all, Ask about this and write again
- [ ] 3.7 Suggestions from the latest report, in all their states
- [ ] 3.8 Coming up, what changed and latest; no amount twice
- [ ] 3.9 Desktop arrangement with the same blocks; Analysis and Cards in two columns
- [ ] 3.10 Daily chart in the soft style

## 4. Plan
- [ ] 4.1 Slider primitive: touch, mouse, keyboard and screen reader
- [ ] 4.2 Budget and limits edited in place, exact entry, usual amount, folded categories
- [ ] 4.3 Undo and Save bar, question before leaving with changes; remove `BudgetSheet`

## 5. The other screens
- [ ] 5.1 Cards: the drawn card first, then what to pay
- [ ] 5.2 Activity: one card per day, quiet totals
- [ ] 5.3 Mintly: greeting, questions of the month, and a question brought from the note
- [ ] 5.4 Alerts, reports, Settings, sign-in and introduction
- [ ] 5.5 Copy in English and Spanish as in "Words"

## 6. Finish
- [ ] 6.1 Go through the table of features in design.md on a phone and on desktop; nothing that worked before is missing
- [ ] 6.2 Go through "Do not use" on every screen
- [ ] 6.3 Remove components, styles, icons and texts that nothing uses
- [ ] 6.4 A fresh reader compares every screen with `pictures/` and design.md; correct what they find
- [ ] 6.5 Pictures of the result in `pictures/`, beside the previous ones, and open points in `follow-ups.md`
