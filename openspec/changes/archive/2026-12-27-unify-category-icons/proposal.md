# unify-category-icons

## Why
A transaction's category looks different depending on the screen. The budget settings screen renders the category as a tinted tile with the category **emoji** (from the `CATEGORIES` map), while the transactions list renders a separate hand-drawn **SVG** glyph (`CategoryIcon`). Same category, two different icons — inconsistent and confusing.

This change makes the transactions list use the **same** category icon as the budget settings screen, backed by a single category→icon mapping, so a given category always looks identical across the app.

## What changes
- `transactions-list`: ADDED — each transaction row MUST render its category icon from the shared category mapping, identical to the budget settings screen (the tinted tile + category emoji), rather than a separate icon set.
- Introduce one reusable `CategoryBadge` component (tinted tile + emoji) backed by the existing `CATEGORIES` map as the single source of truth, and use it on both the transactions surfaces and the budget screen so they cannot drift.

## Impacted capabilities
- `transactions-list` (ADDED)

## Cross-repo
- Frontend-only (`mintly-app`). The `CATEGORIES` map already exists in the client; no backend or contract change.

## Out of scope
- Changing the category set, labels, colors, or the emoji choices themselves.
- The chat screen and the dashboard "recent transactions" web card, which still use the SVG `CategoryIcon`. They can be migrated to `CategoryBadge` in a follow-up if full-app consistency is desired.
- Removing the now-unused SVG `CategoryIcon` component (left in place; no longer used by the transactions list).
