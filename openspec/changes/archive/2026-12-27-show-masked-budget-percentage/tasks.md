# Tasks — Show budget percentage on masked Plan view

## 1. Total budget
- [x] 1.1 In `budget.tsx`, render the rounded `budget.progressPercent` beside the
      masked total progress bar.
- [x] 1.2 Over-budget (>100%) uses the negative color; otherwise muted.

## 2. Per-category
- [x] 2.1 Render the rounded `category.progressPercent` beside each masked
      category progress bar.
- [x] 2.2 Same over-budget color treatment.

## 3. Styles
- [x] 3.1 Add a row wrapper so the bar takes the remaining width and the
      percentage sits to its right; numbers use the monospace family.

## 4. Verify
- [x] 4.1 `npx tsc --noEmit` passes.
- [x] 4.2 `openspec validate show-masked-budget-percentage` passes.
