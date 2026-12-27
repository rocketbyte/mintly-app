# native-bottom-sheets

## Why
On mobile the app still feels like a web page: transient surfaces (the transaction
row's ⋮ options menu) appear as a centered dialog that fades in over the middle of
the screen with no gesture, no spring, and no haptic. Native users expect these to
rise from the bottom as a sheet they can flick away. The building blocks are
already installed (`react-native-reanimated`, `react-native-gesture-handler`,
`expo-haptics`) and the root is wrapped in `GestureHandlerRootView`.

## What changes
- New capability `mobile-motion`: on mobile (iOS/Android), transient surfaces MUST
  present as bottom sheets — sliding up from the bottom edge with a spring, an
  animated backdrop that fades with the sheet, a drag handle, drag-to-dismiss
  (drag down past a threshold or flick), and a light haptic on open. On web they
  MUST keep the centered dialog (no `.web` gesture behavior).
- A reusable `BottomSheet` component provides this and is the standard wrapper for
  mobile menus/pickers/editors. It owns the overlay, animation, gesture, backdrop,
  drag handle, theming surface, and keyboard avoidance.
- `transactions-list` (MODIFIED): the row options menu (income/expense, category,
  comment, delete) MUST be presented in the native bottom sheet on mobile instead
  of the centered modal.

## Impacted capabilities
- `mobile-motion` (ADDED)
- `transactions-list` (MODIFIED — presentation only; the menu's options/behaviors
  are unchanged)

## Out of scope
- Converting every other surface (PeriodPicker, HeaderMenu, sign-out menu) — they
  can adopt `BottomSheet` in follow-ups; this change establishes the component and
  converts the transactions menu as the first adopter.
- Screen-to-screen transitions and list item enter animations.
- Any backend or data change.

## Cross-repo
Frontend-only.
