# Tasks — Hide unbudgeted categories from guests

## 1. Visible category list
- [x] 1.1 In `budget.tsx`, derive `visibleCategories`: for a read-only member,
      filter `EXPENSE_CATEGORIES` to those present in `budget.categories`; for the
      owner, keep the full catalog.
- [x] 1.2 Iterate `visibleCategories` in the category section instead of
      `EXPENSE_CATEGORIES`.

## 2. Empty state
- [x] 2.1 When a guest has no budgeted categories, show a short note
      (`plan.noCategoryBudgets`).

## 3. i18n
- [x] 3.1 Add `plan.noCategoryBudgets` to `en.ts` and `es.ts`.

## 4. Verify
- [x] 4.1 `npx tsc --noEmit` passes.
- [x] 4.2 `openspec validate hide-unbudgeted-categories-for-guests` passes.
