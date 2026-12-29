import { lazy, Suspense, type ComponentType } from 'react';
import { useIsHydrated } from '@/hooks/use-is-hydrated';
import { Card, Loading, Screen, Skeleton } from '@/components/primitives';

/** A page whose code loads the first time it is opened. */
export function lazyPage(load: () => Promise<ComponentType>): ComponentType {
  const Page = lazy(async () => {
    const [page] = await Promise.all([load(), import('@/lib/i18n/later')]);
    return { default: page };
  });
  return function LazyPage() {
    if (!useIsHydrated()) return <PageSkeleton />;
    return (
      <Suspense fallback={<PageSkeleton />}>
        <Page />
      </Suspense>
    );
  };
}

function PageSkeleton() {
  return (
    <Screen header={null}>
      <Loading>
        <Skeleton width="45%" height={28} />
        <Card>
          <Skeleton width="60%" height={36} />
          <Skeleton />
        </Card>
        <Card>
          <Skeleton height={56} />
          <Skeleton height={56} />
        </Card>
      </Loading>
    </Screen>
  );
}
