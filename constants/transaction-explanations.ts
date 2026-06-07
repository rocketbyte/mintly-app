/**
 * Plain-language explanations shown once (per session) after a user applies a
 * transaction option. Copy is intentionally non-technical and describes the
 * actual resulting behavior. Keep in sync with the backend rules.
 */
export type ExplanationKey =
  | 'recurrent'
  | 'fixedExpense'
  | 'transactionType'
  | 'convert'
  | 'category';

export interface TransactionExplanation {
  title: string;
  body: string;
}

export const TRANSACTION_EXPLANATIONS: Record<ExplanationKey, TransactionExplanation> = {
  recurrent: {
    title: 'Recurring transaction',
    body:
      "We'll automatically re-create this transaction every month on the same day, " +
      "so you don't have to add it again. If that day doesn't exist in a shorter " +
      'month — for example the 31st when the next month only has 28 days — it’s ' +
      'created on that month’s last day instead. The new copy stays marked as ' +
      'recurring, so it keeps repeating. Unmark it any time to stop.',
  },
  fixedExpense: {
    title: 'Fixed expense',
    body:
      'This tags the transaction as a fixed, recurring cost — like rent or a ' +
      'subscription. Your other expenses with the same name, amount, and category ' +
      'from the last few months are grouped with it, and the total shows up as ' +
      '“Fixed” on your dashboard, so you can see how much of your money is ' +
      'committed each month. It only labels and groups — it doesn’t create future ' +
      'transactions.',
  },
  transactionType: {
    title: 'Income or expense',
    body:
      'This sets whether the transaction is money coming in (income) or going out ' +
      '(an expense). It updates your balance and the income and expense totals ' +
      'everywhere in the app.',
  },
  convert: {
    title: 'Convert amount',
    body:
      'This recalculates the amount using a rate you enter — handy for converting ' +
      'between currencies. It changes only the number; whether it’s income or an ' +
      'expense stays the same.',
  },
  category: {
    title: 'Category',
    body:
      'Categories group your spending for budgets and the dashboard breakdown. ' +
      'Moving this transaction to another category shifts its amount into that ' +
      'category’s totals.',
  },
};
