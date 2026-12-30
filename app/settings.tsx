import { lazyPage } from '@/components/LazyPage';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default lazyPage(async () => (await import('@/components/settings/SettingsScreen')).SettingsScreen, { title: 'nav.settings', parent: '/(tabs)', shape: 'list' });
