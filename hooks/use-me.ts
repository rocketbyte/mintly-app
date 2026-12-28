import { useQuery } from '@tanstack/react-query';
import { getMe, getTenant } from '@/services';
import { meKeys, tenantKeys } from '@/lib/query-keys';
import { useAppStore } from '@/store';
import { AuthStatus, type Me, type UserProfile, type UserRole } from '@/types';

/** The signed-in identity (`/me`). Enabled once Firebase reports an authed user. */
export function useMe() {
  const authStatus = useAppStore((s) => s.authStatus);
  return useQuery<Me>({
    queryKey: meKeys.me,
    queryFn: getMe,
    enabled: authStatus === AuthStatus.Authenticated,
    staleTime: 5 * 60_000,
  });
}

/**
 * Gate for every domain query. True only once the session is authenticated AND
 * `/me` has succeeded — preserving the backend's first-sight provisioning order
 * (`/me` runs alone before anything else fires). It also waits for the saved
 * wallet and view choices, so nothing loads for the wrong wallet or period.
 * See app-bootstrap spec.
 */
export function useSessionReady(): boolean {
  const authStatus = useAppStore((s) => s.authStatus);
  const walletHydrated = useAppStore((s) => s.walletHydrated);
  const prefsHydrated = useAppStore((s) => s.prefsHydrated);
  const me = useMe();
  return authStatus === AuthStatus.Authenticated && walletHydrated && prefsHydrated && me.isSuccess;
}

/** The caller's tenant profile (`/tenants/me`). Dependent on `/me` succeeding. */
export function useTenant() {
  const ready = useSessionReady();
  return useQuery<UserProfile>({
    queryKey: tenantKeys.tenant,
    queryFn: getTenant,
    enabled: ready,
    staleTime: 5 * 60_000,
  });
}

/** Current user role, derived from the single `me` cache. */
export function useUserRole(): UserRole | null {
  return useMe().data?.role ?? null;
}

export function useIsAdmin(): boolean {
  return useUserRole() === 'admin';
}

export function useIsGuest(): boolean {
  return useUserRole() === 'guest';
}
