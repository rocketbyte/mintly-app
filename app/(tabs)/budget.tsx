import { lazyPage } from '@/components/LazyPage';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default lazyPage(async () => (await import('@/components/plan/PlanScreen')).PlanScreen, { title: 'nav.spending', shape: 'figure' });
