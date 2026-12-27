# Tasks — raise-production-quality

Do the phases in order. After each one the type check, the tests and the web export pass.
Change only what a task names; do not reformat other files.

## 1. Stop false data and dead ends
- [ ] 1.1 Remove the local expense detector and its automatic saving, with a test that no chat message creates a transaction by itself
- [ ] 1.2 Remove controls that do nothing: fake microphone, chat gear, alert switches the server ignores
- [ ] 1.3 Error screen for the whole app and for each page, with Try again and Go home
- [ ] 1.4 Unknown-address page; declare every route; typed routes without `as any`
- [ ] 1.5 Fixed parents from design.md for every page outside the bar
- [ ] 1.6 Signing in on a slow network: keep waiting with a message instead of signing out
- [ ] 1.7 Signing out clears cached data, saved wallet, chat and session state

## 2. Foundation
- [ ] 2.1 Fake API, fake session and a script that renders each screen in the sizes and states of design.md
- [ ] 2.2 Tokens for colour, space, radius, text and motion; theme from context instead of `isDark` props
- [ ] 2.3 Primitives: Screen, Card, Button, IconButton, ListRow, Field, Chip, Segmented, ProgressBar, Badge, Skeleton, EmptyState, ErrorState
- [ ] 2.4 One icon set; replace emoji and text symbols used as icons
- [ ] 2.5 One money formatter with the wallet's currency and the app's language; one amount input that accepts `1,250.50` and `1.250,50`
- [ ] 2.6 One period module in the wallet's timezone, translated, used by every date filter; send the device's timezone when the owner has none
- [ ] 2.7 API client: 20-second limit, cancellation, one 401 retry for every method and for the chat, empty responses, readable errors
- [ ] 2.8 Tests run for `lib`, `store` and `components` too

## 3. Mobile screens
- [ ] 3.1 Bottom bar, top bar and page header
- [ ] 3.2 Home on the insights summary, in the order of design.md
- [ ] 3.3 Analysis screen and its charts
- [ ] 3.4 Activity: filter sheet, active filter chips, totals, sorting, day groups
- [ ] 3.5 Transaction detail and add/edit sheet: any date, currency, card, review confirmation, errors beside each field
- [ ] 3.6 Plan: real month length, exact amounts, one save that restores the previous values if it fails, limit suggestions from the last three months
- [ ] 3.7 Cards: list, detail and payment choice in the new system
- [ ] 3.8 Assistant: proposal card, suggestions that match the data, errors, daily limit, read-only members
- [ ] 3.9 Alerts: open what the alert is about, mark all as read
- [ ] 3.10 Settings, wallet members, onboarding, sign-in and Gmail linking in the new system
- [ ] 3.11 All copy in English and Spanish; test that both files have the same keys

## 4. Performance
- [ ] 4.1 Save the baseline: compressed size of the entry script, requests to open Home, renders while scrolling Activity
- [ ] 4.2 Home reads one summary; no request repeated within its freshness time
- [ ] 4.3 Virtual list with memoised rows; search waits 300 ms and cancels the previous request
- [ ] 4.4 Load Assistant, Analysis, Cards and onboarding on demand where the platform supports it; load only the fonts in use
- [ ] 4.5 Check that fails when the entry script grows over the saved size

## 5. Security and code health
- [ ] 5.1 Hosting headers and content policy, checked against the exported app
- [ ] 5.2 Remove unused packages, files and folders; keep one lockfile, the one the deploy workflow uses
- [ ] 5.3 Update dependencies until the production audit reports no high or critical issue; list any that has no fix
- [ ] 5.4 ESLint with type, hook and accessibility rules; fix the errors; run it in CI
- [ ] 5.5 Split components over 300 lines; share data and logic between the mobile and desktop dashboards
- [ ] 5.6 Remove duplicated styles, colours written by hand and copied server state

## 6. Final passes
- [ ] 6.1 Walk every screen against the checklist in design.md; fix what is found
- [ ] 6.2 Flows on the exported app: open a link, refresh on each page, go back, filter, add, edit, delete, propose from chat, choose a card payment
- [ ] 6.3 Second review by a fresh reader; fix, and record anything out of scope in `follow-ups.md` here
- [ ] 6.4 Pictures of every screen, sizes and requests against the baseline in `results.md` here
