# Tasks — relocate-mobile-period-selector

## Implementation
- [x] Add an `inline` variant to `PeriodPicker`: renders the period's long label as a header-sized tappable title with a chevron-down affordance; keep `chip` as the default.
- [x] In `MobileDashboard`'s `Header`, replace the static title `Text` and the separate chip row with `<PeriodPicker variant="inline" />`; remove the now-unused `headerPickerRow`/`headerTitle` styles and the `describePeriodLong` import.
- [x] Leave the web dashboard on the compact `chip` variant.

## Verification
- [ ] Manual (mobile): the header shows the period label with a chevron; tapping it opens the bottom sheet; selecting a preset updates the label and the cards; no chip appears below the header.
- [ ] Manual (web): the dashboard still shows the compact chip trigger.
- [ ] Confirm the header still shows the greeting and account avatar, correctly aligned.
