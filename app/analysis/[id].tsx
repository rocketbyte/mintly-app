import { lazyPage } from '@/components/LazyPage';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default lazyPage(async () => (await import('@/components/analysis/ReportScreen')).ReportScreen, { title: 'analysis.report', parent: '/analysis', shape: 'words' });
