# adopt-canonical-category-taxonomy

## Why
The client `CATEGORIES` map is keyed by a set/casing that doesn't match what the backend stores (`Food`, `Bills`, `Healthcare`, …), so category lookups miss and every transaction renders the "other" icon. The backend (`mywallet`) is adopting one canonical taxonomy of stable lowercase keys; this change rekeys the client to the same set and adds a normalizer so any legacy or foreign value still resolves correctly.

## Canonical taxonomy (shared with backend)
`food`, `groceries`, `transport`, `travel`, `shopping`, `bills`, `housing`, `health`, `entertainment`, `subscriptions`, `education`, `personal`, `income`, `transfer`, `other`.

## What changes
- `transactions-list`: MODIFIED — the client MUST resolve a raw category string to a canonical `CategoryKey` (case-insensitive, with synonyms for legacy/foreign values) before rendering its icon/label, falling back to `other` only when there is no match. A value with a real match MUST NOT render `other`.
- `budget-management`: MODIFIED — the budget screen's category set is drawn from the canonical taxonomy (expense categories), replacing the old `services`/`home` keys with `bills`/`housing` and adding the new expense categories.

## Impacted capabilities
- `transactions-list` (MODIFIED)
- `budget-management` (MODIFIED)

## Cross-repo
Paired with the `mywallet` producer change `adopt-canonical-category-taxonomy` (extractor emits canonical keys + stored-data migration). Backend ships first. See `openspec.link.json`.

## Out of scope
- The shared `CategoryBadge` component itself (added in `unify-category-icons`); this change only changes the keys it resolves.
- Persisting alert toggles or other budget-screen items unrelated to categories.
