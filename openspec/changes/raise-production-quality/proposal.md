# raise-production-quality

**Depends on** `persist-navigation-state`: this change continues its navigation work.
Archive that change first: it creates the `navigation-state` spec that this one modifies.

## Why
The app works but does not feel finished on a phone, and it shows numbers without saying
what they mean:
- Small text, small touch areas, emoji and text symbols used as icons, and colours that
  are hard to read. Most screens have no loading or error state.
- An error on any screen leaves a blank page, and some pages have no way back.
- The dashboard shows totals but not what changed, what is coming or what can be spent.
- Transactions can only be filtered by date, category and type of list, with no totals.
- Asking the assistant "How much did I spend in the last 30 days?" saves a false expense
  of 30. The microphone button sends a made-up message.
- Amounts always show `$`, whatever the user's currency, and period names are always in
  English.
- The dashboard makes about ten requests to open.

## What changes
- `theming-and-layout`: one soft visual system for mobile, readable and easy to touch.
- `navigation-state`: no dead ends, whatever happens on a screen.
- `insights-experience` (new): a dashboard that answers "how am I doing?" and an Analysis
  screen that explains why.
- `transactions-list`: useful filters with totals.
- `credit-cards-experience`: cards that look and feel like part of the app.
- `chat-experience`: confirm before saving; clear limits and errors.
- `app-quality` (new): money and date display, performance, accessibility, security.

## Impacted capabilities
- `insights-experience`, `app-quality` (ADDED)
- `app-bootstrap` (MODIFIED), `navigation-state` (MODIFIED and ADDED)
- `theming-and-layout` (MODIFIED and ADDED), `transactions-list`,
  `credit-cards-experience`, `chat-experience` (ADDED requirements)

## Out of scope
- The desktop layout, from 1024 px up. It keeps its structure and receives only the shared
  colours, formats, blocks and fixes.
- Native store releases, push notifications, offline editing, voice input.
- What `persist-navigation-state`, `clarify-dashboard-budget-status` and `add-credit-cards`
  already define. Build on them; do not redo them.

## Cross-repo
Needs `raise-production-quality` in `mywallet`. Build and test against a fake API that
follows the contract in design.md.

## Before release (owner)
These need a real account or production, so they are not builder tasks:
- Deploy the `mywallet` change first. Merging this one updates the live site.
- Sign in with Google on the live site and on a phone, and link a Gmail account.
- After a week without reports, move the content policy from report-only to enforced.
