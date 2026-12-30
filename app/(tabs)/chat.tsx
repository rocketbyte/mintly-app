import { lazyPage } from '@/components/LazyPage';
import { placeCode } from '@/lib/place-code';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default lazyPage(placeCode.assistant, { title: 'nav.assistant', shape: 'words' });
