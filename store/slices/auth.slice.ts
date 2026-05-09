import { Platform } from 'react-native';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import type { StateCreator } from 'zustand';
import { apiClient } from '@/lib/api-client';
import { getAuthClient } from '@/lib/firebase';
import * as ApiService from '@/services';
import { AuthStatus, type UserProfile } from '@/types';
import type { AuthSlice, RootState } from '@/store/types';

const AUTH_STATE_TIMEOUT_MS = 5_000;

function isHttpStatus(error: unknown, status: number): boolean {
  return (error as { status?: number } | null | undefined)?.status === status;
}

async function loadOrProvisionTenant(firebaseUser: FirebaseUser): Promise<UserProfile> {
  try {
    return await ApiService.getTenant();
  } catch (error) {
    if (!isHttpStatus(error, 404)) throw error;
    return ApiService.upsertTenant({
      email: firebaseUser.email ?? '',
      full_name: firebaseUser.displayName ?? undefined,
      currency: 'USD',
      budget_limit: 0,
      notifications_enabled: true,
      email_sync_enabled: false,
    });
  }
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
        set({
          user: null,
          me: null,
          authStatus: AuthStatus.Unauthenticated,
          transactions: [],
          transactionTotal: 0,
          budget: null,
          alerts: [],
          dashboardTransactions: [],
          balance: null,
        });
        return;
      }

      apiClient.setTokenProvider(() => firebaseUser.getIdToken());
      try {
        const [me, profile] = await Promise.all([
          ApiService.getMe(),
          loadOrProvisionTenant(firebaseUser),
        ]);
        set({ user: profile, me, authStatus: AuthStatus.Authenticated });
        await Promise.all([
          get().fetchTransactions(),
          get().fetchBudget(),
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
