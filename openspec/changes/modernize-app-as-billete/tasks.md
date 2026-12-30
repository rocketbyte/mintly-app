# Tasks — modernize-app-as-billete (app)

Build all the parts in this order. Merging to `main` publishes the website, so the pull request says that the server part goes first.
Build and test parts 5 and 6 against the contract in `../mywallet/openspec/changes/modernize-app-as-billete/design.md` with the fake API: they do not
wait for the server to be built.

## 0. Before starting
- [x] 0.1 The owner has chosen the brand colour: green (2026-12-30)
- [x] 0.2 The owner asked for the name Billete, and knows the risk in the proposal
- [ ] 0.3 Branch from `main`, with nothing pending from earlier changes

## 1. Base
- [ ] 1.1 Tokens for both themes; the contrast test covers every pair of the table, and categories on the main block
- [ ] 1.2 Manrope cut to its letters, with its licence; function that fits long amounts; menu names at 320 px in both languages
- [ ] 1.3 Card, Button, Field, Segmented, Switch, Slider, Badge, Progress, Notice and rows with the new shape and all their states
- [ ] 1.4 Sheet, side panel, menu and dialog from one component; Back, Escape, focus, dragging and unsaved changes as before
- [ ] 1.5 One way to write amounts, also in the texts of the assistant and the suggestions

## 2. Screens
- [ ] 2.1 Menu, sidebar and Home
- [ ] 2.2 Activity, its filters, its table and the detail of a transaction
- [ ] 2.3 Spending with Month and Budget; Cards and the page of a card
- [ ] 2.4 Forms, Assistant, Alerts, reports, Settings, sign-in, introduction, and the pages for errors
- [ ] 2.5 Remove the tokens and components that nothing uses

## 3. Movement, loading and speed
- [ ] 3.1 Change of place and of tabs, with reduced motion; a test that taps two places quickly
- [ ] 3.2 Placeholder of each block beside it, the 200 ms, the former figures while loading, and the line after 10 seconds
- [ ] 3.3 Code of the other places when Home is still; data when their button is reached
- [ ] 3.4 Tests: movement of the page, first frame of each place, and the requests of Home

## 4. Colour of a card
- [ ] 4.1 Conversions between hue, tone and code, with tests; the 24 names in both languages
- [ ] 4.2 The component, its sliders with finger, mouse and keyboard, and the shine of the card with a contrast test for 200 random colours
- [ ] 4.3 Small drawing of the card in lists

## 5. Interest (released after part 1 of the server)
- [ ] 5.1 Types and fake API with the five cards of the server's design
- [ ] 5.2 The block in Spending, and the two figures in Cards and on a card
- [ ] 5.3 All the cases of section 9, also a server without `projected`; what the server lacks is left out, not "no longer exists"

## 6. Agents (released after part 2 of the server)
- [ ] 6.1 The page in Settings, creating and removing a key, and the steps to connect

## 7. Name
- [ ] 7.1 The name in one constant for both languages, `app.json`, titles, sign-in, icon and logo
- [ ] 7.2 **Owner:** `npx expo prebuild --clean`; name on the Google consent screen; trademark opinion before the stores

## 8. Finish
- [ ] 8.1 Screens at 320, 390, 768 and 1280 px, in both themes and languages: normal, loading, empty, error, over the budget
- [ ] 8.2 Keyboard and screen reader through every component, with axe
- [ ] 8.3 Types, lint, unit tests, flows, size, and `node scripts/openspec-sync.mjs check`
- [ ] 8.4 Pictures of the result beside the mockups
