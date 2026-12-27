# Tasks — unify-period-picker-sheet

## Implementation
- [x] Make the shared `BottomSheet` width-aware: present the centered dialog only at desktop width on web (`isWeb && isDesktop` via `useBreakpoint`); otherwise (native OR narrow browser) rise as a bottom sheet. Fixes the period picker AND every transaction modal at mobile width.
- [x] Rewrite `components/dashboard/PeriodPicker.tsx` to render its preset list inside the shared `BottomSheet` (remove the raw centered `Modal`).
- [x] Style the open menu like the transaction modals: header label, hairline divider, selectable rows with an accent checkmark on the active preset.
- [x] Keep the trigger chip and the `{ isDark, period, onChange }` props unchanged so both `MobileDashboard` and `index.web.tsx` call sites are untouched.
- [x] Reconcile presets with the spec: add `getThisWeekPeriod`/`getThisQuarterPeriod`/`getThisYearPeriod` (calendar-start → today, via `date-fns`), and set `PERIOD_PRESETS` to This week / This month / Last month / This quarter / This year / Last 30 days / Last 90 days. Drop the unused `ytd` preset (replaced by This year). Default period (This month) and the single consumer (`PeriodPicker`) are unaffected.

## Verification
- [ ] Manual (native mobile): tap the chip — choices rise as a draggable bottom sheet; flick-down and backdrop-tap both dismiss; selecting a preset updates the dashboard.
- [ ] Manual (narrow browser, < desktop breakpoint): the chip now opens a bottom sheet (not a centered card), dismissible by backdrop tap.
- [ ] Manual (desktop web): tap the chip — choices appear as a centered dialog.
- [ ] Spot-check a transaction modal (Add transaction / row options) at narrow width — it also rises as a bottom sheet now.
- [ ] Confirm the active preset shows the accent checkmark.
