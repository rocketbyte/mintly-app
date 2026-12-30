import { lazyPage } from '@/components/LazyPage';
import { placeCode } from '@/lib/place-code';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default lazyPage(placeCode.spending, { title: 'nav.spending', shape: 'figure' });
