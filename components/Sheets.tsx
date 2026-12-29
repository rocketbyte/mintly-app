import { PaymentSheet } from '@/components/cards/PaymentSheet';
import { AddSheet } from '@/components/navigation/AddSheet';
import { TransactionSheet } from '@/components/transactions/TransactionSheet';

/**
 * The sheets that can open over any page. They load together, because one opens
 * another: a sheet that still had to load would miss its place in the browser's history.
 */
export default function Sheets() {
  return (
    <>
      <AddSheet />
      <TransactionSheet />
      <PaymentSheet />
    </>
  );
}
