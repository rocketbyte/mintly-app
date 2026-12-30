import { lazy, Suspense } from 'react';
import { Card, Loading, Skeleton, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useTranslation } from '@/lib/i18n';
import type { CreditCard } from '@/types';

// Two pages show it, which would put it in the first download.
const IfUnpaidCard = lazy(() => import('./IfUnpaidCard'));

/** What happens without paying: for one card, or for every card of the wallet. */
export function IfUnpaid({ card }: { card?: CreditCard }) {
  return (
    <Suspense fallback={<IfUnpaidSkeleton name={card?.name} />}>
      <IfUnpaidCard card={card} />
    </Suspense>
  );
}

export function ComparisonSkeleton() {
  return (
    <Loading>
      <Skeleton height={190} />
      {[0, 1, 2, 3].map((row) => (
        <Skeleton key={row} height={30} />
      ))}
    </Loading>
  );
}

/** The place of the block. */
export function IfUnpaidSkeleton({ name }: { name?: string }) {
  const { t } = useTranslation();
  return (
    <Card title={name ? t('unpaid.titleOf', { name }) : t('unpaid.title')}>
      <Text size="label" tone="dim" style={{ marginTop: -space.md }}>
        {t('unpaid.estimate')}
      </Text>
      <ComparisonSkeleton />
    </Card>
  );
}
