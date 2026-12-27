/** Which of the server's card figures a screen shows. */
import type { CreditCard, CreditCardStatus, Transaction } from '@/types';

export const isCardPayment = (tx: Transaction) => tx.cardRole === 'payment';

/** Paying a card settles a debt; its purchases were already counted. */
export const countsAsSpending = (tx: Transaction) => tx.amount < 0 && !isCardPayment(tx);

export interface NextCardPayment {
  total: number;
  dueDate: string;
  isOverdue: boolean;
}

/** What all the cards ask for, and the nearest date; null when nothing is due. */
export function nextCardPayment(cards: CreditCard[]): NextCardPayment | null {
  const due = cards.map((card) => card.status.statement).filter((s) => s.remaining.total > 0);
  if (due.length === 0) return null;
  return {
    total: Math.round(due.reduce((sum, s) => sum + s.remaining.total, 0) * 100) / 100,
    dueDate: due.map((s) => s.dueDate).sort()[0],
    isOverdue: due.some((s) => s.isOverdue),
  };
}

/** Amounts to offer; null when that part of the statement is already covered. */
export function paymentOptions({ statement, balance }: CreditCardStatus) {
  const full = statement.remaining.total > 0 ? statement.remaining.total : null;
  return {
    full,
    minimum: statement.remainingMinimum > 0 ? statement.remainingMinimum : null,
    canPay: full !== null || balance.total > 0,
  };
}
