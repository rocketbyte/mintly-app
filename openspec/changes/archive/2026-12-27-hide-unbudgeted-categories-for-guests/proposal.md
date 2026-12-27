# Hide unbudgeted categories from guest members on the Plan page

## Why

A read-only member ("guest") viewing a shared wallet's Plan page currently sees
the **full** static category catalog — every expense category is rendered, even
ones the owner never gave a budget. For those unbudgeted categories the guest
just sees an empty/0% row, which is noise: the guest cannot configure budgets, so
a category with no budget carries no information for them.

The owner's budget already lists only the categories they actually configured
(the server's `budget.categories` is built from the stored budget document, and
the client only ever persists categories with a positive limit). The Plan screen
simply ignores that and iterates the full catalog for everyone.

## What changes

- For a **guest** (read-only member), the Plan page's category section MUST list
  only the categories present in the server's `budget.categories` (the ones the
  owner budgeted). Categories with no configured budget are not shown.
- For the **owner** (editable view), behavior is unchanged — the full category
  catalog is shown so they can add a budget to any category.
- When a guest's wallet has no budgeted categories at all, the section shows a
  short, friendly note instead of an empty space.

## Impact

- Affected specs: `budget-management` (guest Plan presentation).
- Affected code: `app/(tabs)/budget.tsx` (derive the visible category list by
  role); i18n catalogs (`en.ts`, `es.ts`) gain one empty-state string.
- No backend change — `budget.categories` already contains exactly the
  configured categories.
