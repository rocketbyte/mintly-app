# Tasks — persist-theme-preference

## Implementation
- [x] Add `theme?: 'light' | 'dark'` to the `Me` type and to `UpdateMeInput` in `services/me.service.ts`
- [x] On `/me` load, seed the store's `isDark` from `me.theme === 'dark'` via a `useSyncTheme` hook (mounted at app root), instead of deriving `isDark` from `useColorScheme()` in `app/_layout.tsx`
- [x] Add a `useToggleTheme` hook that optimistically flips `isDark` and fires `updateMe({ theme })` (mirrors the `useUpdateLanguage` persistence path); wire it into both toggle call sites (settings `AppearanceSection`, web sidebar)
- [x] Remove the `setDark(colorScheme === 'dark')` effect so the OS scheme no longer overrides the stored preference

## Tests
- [x] Existing frontend suite green after the change (`npm test`, 32 passing); `tsc --noEmit` clean
- [ ] Hook render tests for `useSyncTheme` / `useToggleTheme` — deferred (needs a React renderer; repo defers hook/render tests, same as the language and monthly-note changes)

## Cross-repo handoff
- [ ] Backend (`mywallet/persist-theme-preference`) deployed with `theme` accepted on `PATCH /me` before merging this side.
- [ ] Archive both change folders the same day.
