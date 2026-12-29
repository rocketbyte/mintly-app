import { Redirect, useLocalSearchParams } from 'expo-router';
import { useIsHydrated } from '@/hooks/use-is-hydrated';
import { lazyPage } from '@/components/LazyPage';

export { PageError as ErrorBoundary } from '@/components/PageError';

const CardsScreen = lazyPage(async () => (await import('@/components/cards/CardsScreen')).CardsScreen);

export default function CardsPage() {
  // Links made before each card had a page of its own.
  const { card } = useLocalSearchParams<{ card?: string }>();
  const isHydrated = useIsHydrated();
  if (card && isHydrated) return <Redirect href={{ pathname: '/cards/[id]', params: { id: card } }} />;
  return <CardsScreen />;
}
