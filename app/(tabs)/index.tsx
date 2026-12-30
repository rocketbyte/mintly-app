import { Platform } from 'react-native';
import { HomeScreen } from '@/components/home/HomeScreen';
import { lazyPage } from '@/components/LazyPage';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { PrepareOtherPlaces } from '@/hooks/use-prepare-place';

export { PageError as ErrorBoundary } from '@/components/PageError';

const DesktopDashboard = lazyPage(
  async () => {
    // The notes come with the page: a moment later they would push down what is under them.
    const [page] = await Promise.all([import('@/components/desktop/DesktopDashboard'), import('@/components/home/mintly')]);
    return page.DesktopDashboard;
  },
  { title: 'nav.home', shape: 'figure' },
);

export default function HomePage() {
  const { isDesktop } = useBreakpoint();
  return (
    <>
      {Platform.OS === 'web' && isDesktop ? <DesktopDashboard /> : <HomeScreen />}
      <PrepareOtherPlaces />
    </>
  );
}
