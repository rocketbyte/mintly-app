import { Platform } from 'react-native';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import type { StateCreator } from 'zustand';
import { apiClient } from '@/lib/api-client';
import { getAuthClient } from '@/lib/firebase';
import { queryClient } from '@/lib/query-client';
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

export const createAuthSlice: StateCreator<RootState, [], [], AuthSlice> = (set, get) => ({
  authStatus: AuthStatus.Unknown,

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
        // Server state lives in the Query cache, not the store — clear it so a
        // different user signing in next never sees stale data. Chat history is
        // client state, reset here too.
        queryClient.clear();
        set({ authStatus: AuthStatus.Unauthenticated, messages: [] });
        return;
      }

      // Wire the token provider and flip status. Domain data loads declaratively
      // through query `enabled` gates (see hooks/use-me `useSessionReady`), which
      // keep `/me` as the sole first authed request to preserve the backend's
      // first-sight tenant-provisioning order.
      apiClient.setTokenProvider(getCurrentIdToken);
      set({ authStatus: AuthStatus.Authenticated });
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
    if (Platform.OS !== 'web') {
      throw new Error('Google sign-in on native is not yet configured. Use email/password for now.');
    }
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(getAuthClient(), provider);
  },

  signOut: async () => {
    await firebaseSignOut(getAuthClient());
  },
});
