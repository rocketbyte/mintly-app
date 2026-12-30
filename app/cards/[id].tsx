import { lazyPage } from '@/components/LazyPage';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default lazyPage(
  async () => {
    const [{ CardScreen }, { PaymentPlanner }] = await Promise.all([import('@/components/cards/CardScreen'), import('@/components/Sheets')]);
    return function CardPage() {
      return <CardScreen Planner={PaymentPlanner} />;
    };
  },
  { title: 'nav.card', parent: '/cards', shape: 'cards' },
);
