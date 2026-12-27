# Tasks — enable-native-google-signin

## Dependencies & config
- [x] Add `@react-native-google-signin/google-signin`.
- [x] Add `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`,
      `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` to `.env.example`.
- [x] Convert `app.json` to a dynamic `app.config.js` that adds the
      `@react-native-google-signin/google-signin` config plugin with
      `iosUrlScheme` from env — only when the env var is present.

## Implementation
- [x] `store/slices/auth.slice.ts`: split `signInWithGoogle` by platform. Web keeps
      `signInWithPopup`; native lazily requires the SDK, configures it with the
      web + iOS client ids, calls `hasPlayServices()` + `signIn()`, then
      `signInWithCredential(GoogleAuthProvider.credential(idToken))`. Normalize a
      cancelled picker to a silent error code.
- [x] `lib/auth-errors.ts`: treat the native cancel code as silent; map
      `DEVELOPER_ERROR` / `PLAY_SERVICES_NOT_AVAILABLE` to friendly messages.
- [x] `app/(auth)/index.tsx`: route the Google button to
      `form.signInWithProvider('google')`; keep Apple/Microsoft as "Coming soon".

## Operator setup (manual, outside code)
- [ ] Create iOS + Android OAuth clients in Firebase `mintly-3f408`.
- [ ] Register debug + EAS keystore SHA-1 fingerprints (Android).
- [ ] Fill `.env` with the web + iOS client ids and the iOS URL scheme.

## Verification
- [ ] `npx expo prebuild` succeeds with the plugin and URL scheme present.
- [ ] Dev build (`eas build --profile development`): tapping Google opens the
      native picker; selecting an account signs in and lands on `(tabs)`.
- [ ] Dismissing the picker returns to the auth screen with no error.
- [ ] Web sign-in with Google still works via popup.
- [ ] Archive the change folder once verified on a real build.
