import type { CategoryKey } from '@/constants/categories';
import { resolveCategoryKey } from '@/constants/categories';
import { isCardPayment } from '@/lib/card-figures';
import { dayIn, isDay, type Day } from '@/lib/period';
import type { Transaction, TransactionDraft, TransactionUpdate } from '@/types';

export type TransactionKind = 'expense' | 'income' | 'card_payment';

/** What the form holds. The amount is null when empty and undefined while it is not a number. */
export interface TransactionForm {
  kind: TransactionKind;
  amount: number | null | undefined;
  currency: string;
  merchant: string;
  category: CategoryKey;
  day: Day;
  cardId: string | null;
  note: string;
  isFixedExpense: boolean;
  isRecurrent: boolean;
}

export type FormField = 'amount' | 'merchant' | 'day' | 'card' | 'currency' | 'category' | 'note';

/** Where the server's name for a field is shown. */
export const FIELD_OF: Record<string, FormField> = {
  amount: 'amount',
  merchant: 'merchant',
  transactionDate: 'day',
  creditCardId: 'card',
  cardRole: 'card',
  currency: 'currency',
  category: 'category',
  note: 'note',
};

export interface Clock {
  today: Day;
  timezone: string;
  now: () => Date;
}

export const emptyForm = (currency: string, today: Day, kind: 'expense' | 'income' = 'expense'): TransactionForm => ({
  kind,
  amount: null,
  currency,
  merchant: '',
  category: kind === 'income' ? 'income' : 'other',
  day: today,
  cardId: null,
  note: '',
  isFixedExpense: false,
  isRecurrent: false,
});

export function formOf(tx: Transaction, walletCurrency: string, timezone: string): TransactionForm {
  return {
    kind: isCardPayment(tx) ? 'card_payment' : tx.amount > 0 ? 'income' : 'expense',
    amount: Math.abs(tx.amount),
    currency: tx.currency ?? walletCurrency,
    merchant: tx.merchant,
    category: resolveCategoryKey(tx.category),
    day: dayIn(timezone, tx.transactionDate),
    cardId: tx.creditCardId ?? null,
    note: tx.note ?? '',
    isFixedExpense: tx.isFixedExpense,
    isRecurrent: tx.isRecurrent,
  };
}

/** The form for something the assistant proposed. */
export function formOfDraft(draft: TransactionDraft, { today, timezone }: Clock): TransactionForm {
  return {
    ...emptyForm(draft.currency, today),
    kind: draft.cardRole === 'payment' ? 'card_payment' : draft.transactionType === 'credit' ? 'income' : 'expense',
    amount: Math.abs(draft.amount),
    merchant: draft.merchant,
    category: resolveCategoryKey(draft.category),
    day: isDay(draft.transactionDate) ? draft.transactionDate : dayIn(timezone, draft.transactionDate),
    cardId: draft.creditCardId ?? null,
    note: draft.note ?? '',
    isFixedExpense: draft.isFixedExpense ?? false,
    isRecurrent: draft.isRecurrent ?? false,
  };
}

/** What keeps the form from being sent, field by field. */
export function problemsOf(form: TransactionForm): Partial<Record<FormField, 'amount' | 'merchant' | 'card' | 'currency'>> {
  return {
    ...(!form.amount && { amount: 'amount' as const }),
    ...(!/^[A-Z]{3}$/.test(form.currency) && { currency: 'currency' as const }),
    ...(!form.merchant.trim() && { merchant: 'merchant' as const }),
    ...(form.kind === 'card_payment' && !form.cardId && { card: 'card' as const }),
  };
}

/** Today is sent with its time, so that it sorts among today's others; another day alone. */
const dateOf = (day: Day, { today, now }: Clock) => (day === today ? now().toISOString() : day);

export function draftOf(form: TransactionForm, clock: Clock, source: TransactionDraft['source']): TransactionDraft {
  const isExpense = form.kind === 'expense';
  return {
    transactionDate: dateOf(form.day, clock),
    merchant: form.merchant.trim(),
    amount: form.amount!,
    currency: form.currency,
    category: form.category,
    transactionType: form.kind === 'income' ? 'credit' : 'debit',
    source,
    ...(form.note.trim() && { note: form.note.trim() }),
    ...(form.cardId && { creditCardId: form.cardId, cardRole: form.kind === 'card_payment' ? 'payment' : 'purchase' }),
    isFixedExpense: isExpense && form.isFixedExpense,
    isRecurrent: form.isRecurrent,
  };
}

/** Only what changed, so that nothing else on the transaction is touched. */
export function updateOf(before: TransactionForm, after: TransactionForm, clock: Clock): TransactionUpdate {
  const update: TransactionUpdate = {};
  if (after.amount !== before.amount) update.amount = after.amount!;
  if (after.currency !== before.currency) update.currency = after.currency;
  if (after.merchant.trim() !== before.merchant) update.merchant = after.merchant.trim();
  if (after.category !== before.category) update.category = after.category;
  if (after.day !== before.day) update.transactionDate = dateOf(after.day, clock);
  if (after.note.trim() !== before.note) update.note = after.note.trim();
  if (after.isRecurrent !== before.isRecurrent) update.isRecurrent = after.isRecurrent;
  const isFixedExpense = after.kind === 'expense' && after.isFixedExpense;
  if (isFixedExpense !== before.isFixedExpense) update.isFixedExpense = isFixedExpense;
  if (after.kind !== before.kind && after.kind !== 'card_payment') {
    update.transactionType = after.kind === 'income' ? 'credit' : 'debit';
  }
  if (after.cardId !== before.cardId || (after.kind === 'card_payment') !== (before.kind === 'card_payment')) {
    update.creditCardId = after.cardId;
    update.cardRole = !after.cardId ? null : after.kind === 'card_payment' ? 'payment' : 'purchase';
  }
  return update;
}
