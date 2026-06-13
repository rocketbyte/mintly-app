/**
 * Financial-advisor explanations for the "Spent this period" card stats. Shown in
 * the shared InfoSheet when a stat is tapped. Copy mirrors how each figure is
 * actually computed on the backend, and is localized — see the `statExplain.*`
 * keys in the i18n catalog.
 */
import { useMemo } from 'react';
import type { InfoContent } from '@/components/InfoSheet';
import { useTranslation } from '@/lib/i18n';

export type DashboardStatKey = 'projected' | 'dailyAvg' | 'fixed';

/** Localized stat explanations, keyed by stat. Re-keys on a language switch. */
export function useDashboardStatExplanations(): Record<DashboardStatKey, InfoContent> {
  const { t } = useTranslation();
  return useMemo(
    () => ({
      dailyAvg: { title: t('statExplain.dailyAvgTitle'), body: t('statExplain.dailyAvgBody') },
      projected: { title: t('statExplain.projectedTitle'), body: t('statExplain.projectedBody') },
      fixed: { title: t('statExplain.fixedTitle'), body: t('statExplain.fixedBody') },
    }),
    [t],
  );
}
