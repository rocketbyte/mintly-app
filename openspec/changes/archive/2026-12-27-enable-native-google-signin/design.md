# Design — enable-native-google-signin

## Approach
Keep the Firebase Web SDK as the single source of auth state on every platform.
The only platform difference is *how the Google credential is obtained*:

- **Web:** `signInWithPopup(GoogleAuthProvider)` (browser-only API, unchanged).
- **Native:** `@react-native-google-signin/google-signin` opens the native
  account picker and returns a Google **ID token**. We convert it to a Firebase
  credential with `GoogleAuthProvider.credential(idToken)` and call
  `signInWithCredential`. From there, the existing `onAuthStateChanged`
  bootstrap, token vending, and route gating all work unchanged.

This avoids `expo-auth-session`'s browser round-trip and gives the native
account-picker UX expected of a store app.

## Why `webClientId` is required on native
Firebase only accepts a Google ID token whose audience (`aud`) is the project's
**Web** OAuth client. `GoogleSignin.configure({ webClientId })` makes the SDK
request a token for that audience, so `signInWithCredential` accepts it on both
iOS and Android. `iosClientId` is additionally required so iOS uses the correct
native client.

## Lazy require to protect the web bundle
The native package is pulled in with `require('@react-native-google-signin/...')`
*inside* the native branch — mirroring the existing `getReactNativePersistence`
dynamic require — so the web build never bundles a native-only module.

## Cancellation handling
`@react-native-google-signin` v13+ returns `{ type: 'cancelled' }` (no throw) and
older flows throw with `statusCodes.SIGN_IN_CANCELLED`. We normalize both to a
Firebase-style silent code (`auth/popup-closed-by-user`) so `use-auth-form`'s
`isUserCancelledAuthError` swallows it — matching the web popup-cancel behavior.

## Build-time config
`iosUrlScheme` (the reversed client id) is native build config, so it must be
present at prebuild time — runtime `EXPO_PUBLIC_*` reads are too late. `app.json`
is converted to `app.config.js`, which spreads the static config and conditionally
appends the google-signin plugin only when `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` is
set. Keeping it conditional means a contributor without the env var can still
prebuild for web/email-only work.

## Files
- `app.config.js` (new, replaces static plugin list in `app.json`)
- `store/slices/auth.slice.ts`
- `lib/auth-errors.ts`
- `app/(auth)/index.tsx`
- `.env.example`
