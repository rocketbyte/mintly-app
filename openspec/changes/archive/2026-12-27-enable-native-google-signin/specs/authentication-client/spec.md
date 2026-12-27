# Authentication (Client) — Delta

## MODIFIED Requirements

### Requirement: Google sign-in (web only for v1)
The app MUST offer Google sign-in on every platform.

- **Web** builds MUST use Firebase `signInWithPopup` with `prompt: select_account`.
- **Native** (iOS/Android) builds MUST use the native Google account picker to
  obtain a Google ID token and then sign in to Firebase via
  `signInWithCredential` using a `GoogleAuthProvider` credential built from that
  token. Native builds MUST be configured with the Web OAuth client id (so the
  returned token is Firebase-compatible) and the iOS OAuth client id.

A user who dismisses or cancels the Google picker MUST be returned to the auth
screen with no error shown. Configuration errors (e.g. a build whose OAuth client
ids / SHA-1 fingerprints are not registered) MUST surface a clear, distinct
message rather than a generic credential error.

The native "Continue with Google" control MUST invoke this sign-in flow; it MUST
NOT show a "not yet available" placeholder. (Apple and Microsoft MAY remain
placeholders.)

#### Scenario: Native user signs in with Google
- **Given** a user on iOS or Android taps "Continue with Google"
- **When** they pick an account in the native Google picker
- **Then** the app exchanges the Google ID token for a Firebase credential, the
  Firebase auth state becomes signed-in, and the root layout routes to `(tabs)`

#### Scenario: Native user cancels the picker
- **Given** the native Google account picker is open
- **When** the user dismisses it without choosing an account
- **Then** the user stays on the auth screen and no error message is shown

#### Scenario: Web user signs in with Google
- **Given** a user on web taps "Continue with Google"
- **When** the Firebase popup completes with `prompt: select_account`
- **Then** the user is signed in via `signInWithPopup`
