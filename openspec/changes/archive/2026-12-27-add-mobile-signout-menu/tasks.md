# Tasks — add-mobile-signout-menu

## Implementation
- [x] Add a `HeaderMenu` component (`components/dashboard/HeaderMenu.tsx`) — RN Modal sheet anchored top-right with email header, theme-toggle row, and sign-out row.
- [x] Wire the menu into the mobile dashboard header (`components/dashboard/MobileDashboard.tsx`). The existing avatar is now a `Pressable` that toggles the menu. Web sidebar (`(tabs)/_layout.tsx`) is untouched.
- [x] Sign-out row presents a confirmation dialog ("Sign out of MyWallet?") via `Alert.alert` on native and `window.confirm` on web (`react-native-web` doesn't support `Alert.alert` reliably). Cancel closes the menu unchanged.
- [x] Email pulled from `useAppStore((s) => s.me?.email)`; falls back to literal "Signed in" when missing.
- [x] Theme toggle reuses `useAppStore().toggleDark` directly — no duplicated logic.

## Tests
- [ ] Component test: tapping the header menu icon opens the sheet and renders email + theme toggle + sign-out row.
- [ ] Component test: tapping sign-out shows the confirmation dialog; cancel closes it without calling `signOut`; confirm calls `signOut` exactly once.
- [ ] Manual smoke (mobile build): tap the dashboard header menu, sign out, land back on auth screen.

## Cross-repo handoff
- N/A — repo-local change (`--no-pair`).
