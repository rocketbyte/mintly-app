import { useState } from 'react';
import { ErrorState, Loading, Sheet, Skeleton } from '@/components/primitives';
import { useTransaction } from '@/hooks/use-transactions';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';
import type { TransactionSheet as OpenSheet } from '@/store/types';
import { TransactionDetail } from './TransactionDetail';
import { TransactionForm } from './TransactionForm';

/** One transaction, to see, change or add. It opens over any page. */
export function TransactionSheet() {
  const open = useAppStore((s) => s.transactionSheet);
  const close = useAppStore((s) => s.closeTransactionSheet);
  // What it showed stays while it moves away.
  const [last, setLast] = useState<OpenSheet | null>(open);
  if (open && open !== last) setLast(open);
  if (!last) return null;

  if (last.mode === 'add') {
    return <TransactionForm visible={open !== null} onClose={close} kind={last.kind} draft={last.draft} proposal={last.proposal} />;
  }
  // Another transaction starts clean: no error, change or answer of the one before.
  return <Existing key={last.id} id={last.id} isEditing={last.mode === 'edit'} visible={open !== null} onClose={close} />;
}

interface ExistingProps {
  id: string;
  isEditing: boolean;
  visible: boolean;
  onClose: () => void;
}

function Existing({ id, isEditing, visible, onClose }: ExistingProps) {
  const { t } = useTranslation();
  const query = useTransaction(id);
  if (!query.data) {
    return (
      <Sheet visible={visible} onClose={onClose} title={t('transactions.one')}>
        {query.isError ? (
          <ErrorState title={t('transactions.oneError')} error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <Loading>
            <Skeleton height={36} width="60%" />
            <Skeleton />
            <Skeleton />
          </Loading>
        )}
      </Sheet>
    );
  }
  if (isEditing) return <TransactionForm visible={visible} onClose={onClose} transaction={query.data} />;
  return <TransactionDetail visible={visible} onClose={onClose} transaction={query.data} />;
}
