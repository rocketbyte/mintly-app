import { lazyPage } from '@/components/LazyPage';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default lazyPage(async () => (await import('@/components/OnboardingScreen')).OnboardingScreen, { title: 'onboarding.title', shape: 'words' });
