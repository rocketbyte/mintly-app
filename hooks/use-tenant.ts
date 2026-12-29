import { useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTenant } from '@/hooks/use-me';
import { useWalletContext } from '@/hooks/use-wallets';
import { invalidateTransactionDependents } from '@/lib/invalidate-transactions';
import { deviceTimezone } from '@/lib/period';
import { tenantKeys } from '@/lib/query-keys';
import { updateTenant } from '@/services';
import type { Tenant, TenantUpdate } from '@/types';

/** Changes the owner's wallet. Its currency and timezone decide every figure, so those load again. */
export function useUpdateTenant() {
  const qc = useQueryClient();
  return useMutation<Tenant, Error, TenantUpdate>({
    mutationFn: updateTenant,
    onSuccess: (tenant, update) => {
      qc.setQueryData<Tenant>(tenantKeys.tenant, tenant);
      if (update.currency || update.timezone) invalidateTransactionDependents(qc);
    },
  });
}

/** Headless: gives the wallet this device's timezone when its owner has none saved. */
export function useSaveTimezone(): void {
  const { isReadOnly, activeWallet } = useWalletContext();
  const needsOne = useTenant().data?.timezoneIsDefault === true && activeWallet !== null && !isReadOnly;
  const { mutate } = useUpdateTenant();
  useEffect(() => {
    if (needsOne) mutate({ timezone: deviceTimezone() });
  }, [needsOne, mutate]);
}
