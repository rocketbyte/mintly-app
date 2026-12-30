import { lazyPage } from '@/components/LazyPage';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default lazyPage(async () => (await import('@/components/alerts/AlertsScreen')).AlertsScreen, { title: 'nav.alerts', parent: '/(tabs)', shape: 'list' });
