import { lazy, Suspense, useState, type ComponentType } from 'react';
import type { CardFormSheetProps } from './CardFormSheet';
import type { LoanFormSheetProps } from './LoanFormSheet';

const sheets = () => import('@/components/Sheets');

/** A form whose code loads the first time it opens. */
function onFirstOpen<Props extends { target: unknown }>(load: () => Promise<ComponentType<Props>>): ComponentType<Props> {
  const Form = lazy(async () => ({ default: await load() })) as unknown as ComponentType<Props>;
  return function FormWhenOpen(props) {
    const isOpen = props.target !== null;
    const [isLoaded, setLoaded] = useState(isOpen);
    if (isOpen && !isLoaded) setLoaded(true);
    if (!isLoaded) return null;
    return (
      <Suspense fallback={null}>
        <Form {...props} />
      </Suspense>
    );
  };
}

export const CardForm = onFirstOpen<CardFormSheetProps>(async () => (await sheets()).CardFormSheet);
export const LoanForm = onFirstOpen<LoanFormSheetProps>(async () => (await sheets()).LoanFormSheet);
