import { Platform } from 'react-native';
import { HomeScreen } from '@/components/home/HomeScreen';
import { lazyPage } from '@/components/LazyPage';
import { useBreakpoint } from '@/hooks/use-breakpoint';

export { PageError as ErrorBoundary } from '@/components/PageError';

const DesktopDashboard = lazyPage(async () => (await import('@/components/desktop/DesktopDashboard')).DesktopDashboard);

export default function HomePage() {
  const { isDesktop } = useBreakpoint();
  return Platform.OS === 'web' && isDesktop ? <DesktopDashboard /> : <HomeScreen />;
}
