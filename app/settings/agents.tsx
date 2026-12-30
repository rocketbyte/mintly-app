import { lazyPage } from '@/components/LazyPage';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default lazyPage(async () => (await import('@/components/settings/AgentsScreen')).AgentsScreen, { title: 'nav.agents', parent: '/settings', shape: 'list' });
