# Tasks — % of budget in category donut center

## 1. Data plumbing
- [x] 1.1 Pass the budget percentage (`data.pct`) and a `hasBudget` flag
      (`budgetHidden || budgetLimit > 0`) into `CategoriesDonut`.

## 2. Donut center
- [x] 2.1 When a budget exists, render the rounded percentage + "of budget"
      sublabel instead of the total amount.
- [x] 2.2 Over 100% renders the percentage in the negative color.
- [x] 2.3 With no budget, keep the existing total-spent amount.

## 3. i18n
- [x] 3.1 Add `dashboard.ofBudget` to `en.ts` and `es.ts`.

## 4. Verify
- [x] 4.1 `npx tsc --noEmit` passes.
- [x] 4.2 `openspec validate show-budget-percent-in-category-donut` passes.
