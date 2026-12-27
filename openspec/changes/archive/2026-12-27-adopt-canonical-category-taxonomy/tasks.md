# Tasks — adopt-canonical-category-taxonomy

## Implementation
- [x] Rekey `constants/categories.ts` to the canonical set (15 keys) with label/emoji/color/tint for each; update the `CategoryKey` union and `CATEGORY_LIST`.
- [x] Add `resolveCategoryKey(raw?: string): CategoryKey` with an alias map (legacy client keys, capitalized backend labels, synonyms) and `other` fallback; export a `resolveCategory(raw)` helper too.
- [x] `CategoryBadge`: resolve the incoming category via `resolveCategory` before lookup.
- [x] `TransactionItem` + `app/(tabs)/transactions.tsx`: use `resolveCategory`/`resolveCategoryKey` for label lookup and the category filter.
- [x] Retire the SVG `CategoryIcon`: migrated the chat screen and the web "recent transactions" card to `CategoryBadge`; removed `components/icons/category-icons.tsx` and its re-export.
- [x] `app/(tabs)/budget.tsx`: derive `EXPENSE_CATEGORIES` from the canonical `EXPENSE_CATEGORY_KEYS` (excludes `income`, `transfer`, `other`).
- [x] `lib/ai.ts`: updated the on-device category guesser to canonical keys (added `subscriptions`/`travel`, `services`→`bills`, `home`→`housing`).

## Tests
- [x] `resolveCategoryKey`: `Food`→`food`, `Healthcare`→`health`, `Subscription`→`subscriptions`, `services`→`bills`, `home`→`housing`, `Zzz`→`other`, `food`→`food` (`services/__tests__/categories.test.ts`).

## Cross-repo handoff
- [ ] Merge after the `mywallet` producer change is deployed (extractor emits canonical keys + data migrated).
- [ ] Archive both change folders the same day.
