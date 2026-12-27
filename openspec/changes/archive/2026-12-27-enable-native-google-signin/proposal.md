# enable-native-google-signin

## Why
Google sign-in works on web but is a dead end on iOS and Android. The web path
uses Firebase's `signInWithPopup`, a browser-only API, while the native path was
never implemented: the store's `signInWithGoogle` throws on `Platform.OS !== 'web'`
and the native auth screen routes the "Continue with Google" button to a
"Coming soon … not yet enabled" alert. For a store-deployed mobile app, Google
must be a real sign-in option, not a placeholder.

## What changes
- `authentication-client`: MODIFIED — the "Google sign-in (web only for v1)"
  requirement is replaced. Native (iOS/Android) builds MUST sign in with Google
  using the native account picker (`@react-native-google-signin/google-signin`),
  exchanging the returned Google ID token for a Firebase credential via
  `signInWithCredential`. Web keeps `signInWithPopup`. A user who dismisses the
  picker MUST NOT see an error.
- The native auth screen's "Continue with Google" button MUST invoke the real
  sign-in flow instead of the "Coming soon" alert. Apple and Microsoft remain
  "coming soon".
- Native Google configuration (web + iOS OAuth client IDs, iOS URL scheme) is
  sourced from `EXPO_PUBLIC_GOOGLE_*` env vars; the iOS URL scheme is injected at
  build time via a dynamic Expo config.

## Impacted capabilities
- `authentication-client` (MODIFIED)

## Out of scope
- Apple and Microsoft sign-in (still "coming soon").
- Any backend change. The backend already verifies Firebase ID tokens and is
  agnostic to the sign-in provider, so no cross-repo pairing is required.
- Changing email/password or sign-out behavior.

## Operator prerequisites (cannot be done in code)
These live in Firebase project `mintly-3f408` / Google Cloud Console:
1. An **iOS OAuth client** for bundle id `com.rocketbyte.mintly` (yields the iOS
   client ID and the reversed-client-ID URL scheme).
2. An **Android OAuth client** for package `com.rocketbyte.mintly` with the
   **debug** and **EAS** keystore **SHA-1** fingerprints registered (missing
   SHA-1s cause a silent `DEVELOPER_ERROR`).
3. The existing **Web client ID** (already created for web sign-in), used as
   `webClientId` so Google returns a Firebase-compatible ID token on both
   platforms.

Values are placed in `.env` as `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`,
`EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, and `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME`.

## Build note
The native module requires a dev/prebuild — it does not run in Expo Go. After
setting the env vars: `npx expo prebuild` then `eas build --profile development`
(or `production` for store builds).
