# Tasks — lower-add-transaction-fab

## Implementation
- [x] Lower the FAB's `bottom` offset in `app/(tabs)/transactions.tsx` so it sits just clear of the tab bar icons (iOS 100→80, Android 80→60, web 24→10) — about as low as it goes without overlapping them.

## Verification
- [ ] Manual (iOS/Android): the FAB sits just above the tab bar, not floating mid-screen, and the tab bar stays tappable.
- [ ] Manual (web): the FAB sits comfortably in the bottom-right.
