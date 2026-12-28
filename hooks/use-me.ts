import { useQuery } from '@tanstack/react-query';
import { getMe, getTenant } from '@/services';
import type { Language } from '@/lib/i18n';
import { deviceTimezone } from '@/lib/period';
import { meKeys, tenantKeys } from '@/lib/query-keys';
import { useIsHydrated } from '@/hooks/use-is-hydrated';
import { useAppStore } from '@/store';
import { AuthStatus, type Me, type Tenant } from '@/types';

/** The signed-in identity (`/me`). Enabled once Firebase reports an authed user. */
export function useMe() {
  const authStatus = useAppStore((s) => s.authStatus);
  return useQuery<Me>({
    queryKey: meKeys.me,
    queryFn: ({ signal }) => getMe({ signal }),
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

/** The acting wallet's settings (`/tenants/me`). Dependent on `/me` succeeding. */
export function useTenant() {
  const ready = useSessionReady();
  return useQuery<Tenant>({
    queryKey: tenantKeys.tenant,
    queryFn: ({ signal }) => getTenant({ signal }),
    enabled: ready,
    staleTime: 5 * 60_000,
  });
}

/** What amounts and dates of the acting wallet are written with. */
export function useWalletSettings(): { currency: string; timezone: string; language: Language } {
  const tenant = useTenant().data;
  const language = useAppStore((s) => s.language);
  const isHydrated = useIsHydrated();
  return { currency: tenant?.currency ?? 'USD', timezone: tenant?.timezone ?? (isHydrated ? deviceTimezone() : 'UTC'), language };
}

export function useIsAdmin(): boolean {
  return useMe().data?.role === 'admin';
}
