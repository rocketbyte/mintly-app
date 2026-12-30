import { lazy, Suspense, type ComponentType } from 'react';
import { View } from 'react-native';
import type { Href } from 'expo-router';
import { useIsHydrated } from '@/hooks/use-is-hydrated';
import { Card, Loading, Screen, Skeleton, SkeletonRows } from '@/components/primitives';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

interface Outline {
  title: TranslationKey;
  /** As in the page itself. */
  parent?: Href;
  shape: 'list' | 'figure' | 'cards' | 'words';
}

/** A page whose code loads the first time it is opened. Until then it has its name and its outline. */
export function lazyPage(load: () => Promise<ComponentType>, outline: Outline): ComponentType {
  const Page = lazy(async () => {
    const [page] = await Promise.all([load(), import('@/lib/i18n/later')]);
    return { default: page };
  });
  return function LazyPage() {
    if (!useIsHydrated()) return <PageSkeleton {...outline} />;
    return (
      <Suspense fallback={<PageSkeleton {...outline} />}>
        <Page />
      </Suspense>
    );
  };
}

function PageSkeleton({ title, parent, shape }: Outline) {
  const { t } = useTranslation();
  return (
    <Screen title={t(title)} parent={parent} wide={!parent}>
      <Loading>
        {shape === 'figure' && <Skeleton height={52} round={16} />}
        {shape === 'cards' && <Skeleton height={210} round={24} />}
        {(shape === 'figure' || shape === 'cards') && (
          <Card kind="main">
            <View>
              <Skeleton width="40%" text="label" />
              <Skeleton width="75%" text="hero" />
            </View>
            <Skeleton height={50} round={16} />
          </Card>
        )}
        {shape === 'list' && <Skeleton height={50} round={16} />}
        {shape === 'words' ? (
          <>
            <Skeleton width={40} height={40} />
            <Skeleton width="60%" text="figure" />
            <Skeleton width="85%" text="body" />
          </>
        ) : (
          <Card flush>
            <SkeletonRows count={shape === 'list' ? 7 : 3} flush />
          </Card>
        )}
      </Loading>
    </Screen>
  );
}
