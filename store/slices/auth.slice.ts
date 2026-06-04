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
import { budgetKeys } from '@/hooks/useBudget';
import * as ApiService from '@/services';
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
  user: null,
  me: null,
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

    const unsubscribe = onAuthStateChanged(authClient, async (firebaseUser) => {
      clearTimeout(timeoutId);

      if (!firebaseUser) {
        apiClient.setTokenProvider(null);
        // Budget lives in TanStack Query, not the store — drop it from the cache
        // so a different user signing in next never sees stale budget data.
        queryClient.removeQueries({ queryKey: budgetKeys.all });
        set({
          user: null,
          me: null,
          authStatus: AuthStatus.Unauthenticated,
          transactions: [],
          transactionTotal: 0,
          alerts: [],
          dashboardTransactions: [],
          balance: null,
        });
        return;
      }

      apiClient.setTokenProvider(getCurrentIdToken);
      try {
        // Serialize the first authed request. The backend's auth middleware
        // upserts the User and Tenant on first sight of a new identity; two
        // parallel requests for a brand-new user race the unique index on
        // `Tenant.primaryUserId`, the loser gets E11000, and the middleware
        // surfaces it as a 401. Letting /me run alone guarantees the rows
        // exist before anything else fires.
        const me = await ApiService.getMe();
        const profile = await ApiService.getTenant();
        set({ user: profile, me, authStatus: AuthStatus.Authenticated });
        await Promise.all([
          get().fetchTransactions(),
          get().fetchAlerts(),
          get().fetchDashboard(),
        ]);
      } catch (error) {
        console.warn('[auth] failed to load user profile', error);
        set({ user: null, me: null, authStatus: AuthStatus.Authenticated });
      }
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
