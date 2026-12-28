import { Platform } from 'react-native';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import type { StateCreator } from 'zustand';
import { apiClient } from '@/lib/api-client';
import { getAuthClient } from '@/lib/firebase';
import { queryClient } from '@/lib/query-client';
import { toReturnPath } from '@/lib/saved-session';
import { AuthStatus } from '@/types';
import type { AuthSlice, RootState } from '@/store/types';

const AUTH_STATE_TIMEOUT_MS = 5_000;

// Always resolves against `auth.currentUser` rather than a captured User
// reference, so a request issued during an account switch picks up the new
// user's token. `forceRefresh` is honored so the API client can re-mint on a
// 401 instead of replaying a stale cached token.
async function getCurrentIdToken(forceRefresh = false): Promise<string | null> {
  const user = getAuthClient().currentUser;
  if (!user) return null;
  return user.getIdToken(forceRefresh);
}

// Normalize a cancelled native Google picker to the same code the web popup
// uses, so `isUserCancelledAuthError` swallows it instead of showing an error.
function makeCancelledError(): Error & { code: string } {
  const err = new Error('Google sign-in cancelled') as Error & { code: string };
  err.code = 'auth/popup-closed-by-user';
  return err;
}

/** Leaves nothing of the previous user behind, neither in memory nor in saved state. */
function forgetUserData(state: RootState): void {
  queryClient.clear();
  state.forgetWallet();
  state.clearChat();
  state.resetViewChoices();
}

export const createAuthSlice: StateCreator<RootState, [], [], AuthSlice> = (set, get) => ({
  authStatus: AuthStatus.Unknown,
  userId: null,
  returnTo: null,
  hasSignedOut: false,

  setReturnTo: (href) => {
    if (href && get().hasSignedOut) return;
    set({ returnTo: toReturnPath(href) });
  },

  bootstrapAuth: () => {
    let authClient;
    try {
      authClient = getAuthClient();
    } catch (error) {
      console.error('[auth] Firebase failed to initialize — falling back to unauthenticated', error);
      set({ authStatus: AuthStatus.Unauthenticated });
      return () => {};
    }

    // Hard fallback: if Firebase never fires onAuthStateChanged within the
    // timeout (network blocked, SDK hung), drop to unauthenticated so the UI shows.
    const timeoutId = setTimeout(() => {
      if (get().authStatus === AuthStatus.Unknown) {
        console.warn('[auth] onAuthStateChanged timeout — forcing unauthenticated');
        set({ authStatus: AuthStatus.Unauthenticated });
      }
    }, AUTH_STATE_TIMEOUT_MS);

    const unsubscribe = onAuthStateChanged(authClient, (firebaseUser) => {
      clearTimeout(timeoutId);

      if (!firebaseUser) {
        apiClient.setTokenProvider(null);
        const signedOut = get().authStatus === AuthStatus.Authenticated;
        set({
          authStatus: AuthStatus.Unauthenticated,
          userId: null,
          ...(signedOut && { hasSignedOut: true, returnTo: null }),
        });
        forgetUserData(get());
        return;
      }

      // Wire the token provider and flip status. Domain data loads declaratively
      // through query `enabled` gates (see hooks/use-me `useSessionReady`), which
      // keep `/me` as the sole first authed request to preserve the backend's
      // first-sight tenant-provisioning order.
      apiClient.setTokenProvider(getCurrentIdToken);
      // The account can change without a sign-out seen here, e.g. in another tab.
      const previousUserId = get().userId;
      if (previousUserId && previousUserId !== firebaseUser.uid) forgetUserData(get());
      set({ authStatus: AuthStatus.Authenticated, userId: firebaseUser.uid, hasSignedOut: false });
    });

    return () => {
      clearTimeout(timeoutId);
      unsubscribe();
    };
  },

  signIn: async (email, password) => {
    await signInWithEmailAndPassword(getAuthClient(), email.trim(), password);
  },

  signUp: async (email, password, fullName) => {
    const credential = await createUserWithEmailAndPassword(getAuthClient(), email.trim(), password);
    if (fullName) {
      await updateProfile(credential.user, { displayName: fullName });
    }
  },

  signInWithGoogle: async () => {
    if (Platform.OS === 'web') {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(getAuthClient(), provider);
      return;
    }

    // Native: obtain a Google ID token via the native account picker, then
    // exchange it for a Firebase credential. The package is required lazily so
    // the web bundle never pulls in this native-only module (mirrors the
    // dynamic `getReactNativePersistence` require in lib/firebase.ts).
    const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
    if (!webClientId) {
      throw new Error(
        'Google sign-in is not configured: set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in your env.',
      );
    }

    // Expo Go has no RNGoogleSignin native module — requiring the package there
    // throws a fatal TurboModuleRegistry error before our catch can run. Detect
    // the Go sandbox first and fail with guidance instead of a red screen.
    const Constants = require('expo-constants').default;
    if (Constants.appOwnership === 'expo') {
      throw new Error(
        'Google sign-in is not available in Expo Go. Run the development build (yarn ios / yarn android), or sign in with email & password here.',
      );
    }

    let googleSigninModule;
    try {
      googleSigninModule = require('@react-native-google-signin/google-signin');
    } catch {
      throw new Error(
        'The Google sign-in native module is missing from this build. Rebuild the app (npx expo run:ios) and try again.',
      );
    }
    const { GoogleSignin, statusCodes } = googleSigninModule;
    GoogleSignin.configure({
      webClientId,
      iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    });

    let idToken: string | null | undefined;
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const result = await GoogleSignin.signIn();
      // v13+ returns a discriminated union { type, data }; older flows returned
      // the user object directly. Support both, and treat an explicit
      // "cancelled" result as a silent dismissal.
      if (result?.type === 'cancelled') throw makeCancelledError();
      idToken = result?.data?.idToken ?? result?.idToken;
    } catch (err) {
      if ((err as { code?: string })?.code === statusCodes.SIGN_IN_CANCELLED) {
        throw makeCancelledError();
      }
      throw err;
    }

    if (!idToken) throw makeCancelledError();

    const credential = GoogleAuthProvider.credential(idToken);
    await signInWithCredential(getAuthClient(), credential);
  },

  signOut: async () => {
    await firebaseSignOut(getAuthClient());
  },
});
