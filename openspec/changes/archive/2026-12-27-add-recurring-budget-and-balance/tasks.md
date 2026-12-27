# Tasks — add-recurring-budget-and-balance

> Supersedes the original frontend tasks of this change. The save-pill / "Done" / Zustand-slice approach is replaced by TanStack Query, a manual-total-caps-the-sliders model, a bottom-tab entry, and a back-to-dashboard control.

## Implementation
- [x] Add a reusable, dependency-free `Slider` (PanResponder-based, works on web + iOS + Android) with value, min/max/step, `onChange`, `onSlidingComplete`, and accessible track/thumb.
- [x] Add `@tanstack/react-query`; mount a single `QueryClient` + `QueryClientProvider` at the app root (`app/_layout.tsx`, client in `lib/query-client.ts`).
- [x] Add `hooks/useBudget.ts`: `useCurrentBudget()` (`useQuery` on `GET /api/budgets/current`) and `useSaveBudget()` (`useMutation` upserting via `POST /api/budgets`, writing the result into the budget query cache).
- [x] Move the budget screen to a tab route `app/(tabs)/budget.tsx`: a manual total-budget amount input, per-category sliders bounded `[0, total]`. Local edit state hydrated from the query, guarded against clobbering in-progress edits.
- [x] Make the entered total the **max** of every category slider (min 0). Lowering the total clamps each category value down to the new total before persisting.
- [x] Autosave on every change: category slider release (`onSlidingComplete`) and total amount commit (blur/submit) call `useSaveBudget`. No Save button and **no "Saved" label**; only inline error on failure.
- [x] Replace the "Done" action with a **back affordance on the left** that calls `router.navigate('/(tabs)')` (explicit dashboard nav, not history).
- [x] Register the screen as the **last** tab in the mobile bottom tab bar (`app/(tabs)/_layout.tsx`); repoint the web sidebar "Budget & Settings" link and `HeaderMenu` to `/(tabs)/budget`; remove the old `app/budget-setup.tsx` route + its `Stack.Screen`.
- [x] When the shown budget `isCarriedForward`, display a "Carried from last month" hint; any autosave persists it to the current month.
- [x] Update `useDashboardData` to read `totalBudget` / `balance` from `useCurrentBudget()` (shared cache) instead of `DEFAULT_BUDGET_LIMIT`.
- [x] Remove the Zustand budget slice (`store/slices/budget.slice.ts`, `BudgetSlice` type, root-store wiring, and the `fetchBudget()` call in auth bootstrap); clear the budget query cache on sign-out.

## Tests
- [ ] Hook test: `useSaveBudget` writes the returned budget into the `['budget','current']` cache so the dashboard re-renders.
- [ ] Component test: setting the total to $4,000 makes each category slider's max $4,000.
- [ ] Component test: lowering the total below a category value clamps and persists the clamped value.
- [ ] Component test: a carried-forward budget shows the "carried" hint.
- [ ] Dashboard test: balance glance renders the server `balance` value, not the 3800 default.

## Cross-repo handoff
- [ ] Merge after the `mywallet` side is deployed (new fields are additive; carry-forward verified in staging).
- [ ] Archive both change folders together.
