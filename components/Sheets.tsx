import { ConfirmQuestion } from '@/components/ConfirmQuestion';
import { PaymentSheet } from '@/components/cards/PaymentSheet';
import { AddSheet } from '@/components/navigation/AddSheet';
import { TransactionSheet } from '@/components/transactions/TransactionSheet';

// Also for the pages with a card, which would otherwise put them in the first download.
export { CardFormSheet } from '@/components/cards/CardFormSheet';
export { PaymentPlanner } from '@/components/cards/PaymentPlanner';
export { LoanFormSheet } from '@/components/cards/LoanFormSheet';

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
      <ConfirmQuestion />
    </>
  );
}
