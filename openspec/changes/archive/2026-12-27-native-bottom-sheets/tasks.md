# Tasks — native-bottom-sheets

## Reusable component
- [ ] `components/BottomSheet.tsx`:
  - Native: Reanimated slide-up + spring, animated backdrop (`AnimatedPressable`),
    `Gesture.Pan` drag-to-dismiss (distance/velocity threshold, spring-back),
    drag handle, `expo-haptics` light impact on open, safe-area bottom inset,
    `KeyboardAvoidingView` so inputs clear the keyboard. Stays mounted through the
    exit animation.
  - Web: centered dialog (fade, tap-outside to close) — no gesture/haptics.
  - Themed surface from `useThemeColors(isDark)`.

## Adopt in the transactions menu
- [ ] `components/TransactionActionsMenu.tsx`: replace the centered `Modal` +
      backdrop wrapper with `BottomSheet`; keep all inner content (header/back,
      income/expense, category picker, comment editor, delete) unchanged.

## Verification
- [ ] Mobile: ⋮ opens as a sheet, springs up, backdrop fades, handle visible.
- [ ] Drag down past threshold / flick → closes; small drag → snaps back.
- [ ] Haptic fires on open.
- [ ] Comment editor: keyboard pushes the sheet up; input + Save stay visible.
- [ ] Category/comment/back navigation still works inside the sheet.
- [ ] Web: still a centered dialog, tap-outside closes, no handle/gesture.
