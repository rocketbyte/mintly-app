/** Which of the server's card figures a screen shows. */
import type { CreditCard, CreditCardStatus, ProjectedCard, Transaction } from '@/types';

export const isCardPayment = (tx: Transaction) => tx.cardRole === 'payment';

/** Paying a card settles a debt; its purchases were already counted. */
export const countsAsSpending = (tx: Transaction) => tx.amount < 0 && !isCardPayment(tx);

export interface NextCardPayment {
  total: number;
  dueDate: string;
  isOverdue: boolean;
  /** Null as well when something is overdue but not since when. */
  overdueSince: string | null;
}

/**
 * The day a payment became overdue; null when none is, or when it was an earlier
 * statement's, whose date the server does not give: `dueDate` is the current one's.
 */
export function overdueSince({ isOverdue, dueDate, overduePrincipal }: CreditCardStatus['statement'], today: string): string | null {
  return isOverdue && dueDate < today && !(overduePrincipal > 0) ? dueDate : null;
}

/** What all the cards ask for, and the nearest date; null when nothing is due. */
export function nextCardPayment(cards: CreditCard[], today: string): NextCardPayment | null {
  const due = cards.map((card) => card.status.statement).filter((s) => s.remaining.total > 0);
  if (due.length === 0) return null;
  const since = due.filter((s) => s.isOverdue).map((s) => overdueSince(s, today));
  return {
    total: Math.round(due.reduce((sum, s) => sum + s.remaining.total, 0) * 100) / 100,
    dueDate: due.map((s) => s.dueDate).sort()[0],
    isOverdue: since.length > 0,
    overdueSince: since.includes(null) ? null : (since.sort()[0] ?? null),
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

/** Lenders look more kindly on use under 30%; from 90% a purchase can be refused. */
export function limitUse(percent: number): 'low' | 'some' | 'high' {
  if (percent >= 90) return 'high';
  return percent >= 30 ? 'some' : 'low';
}

/** How much of the card's limit is taken; null without a limit. A credit takes nothing. */
export const usedPercent = ({ creditLimit, status }: CreditCard): number | null =>
  creditLimit > 0 ? (Math.max(0, status.balance.total) / creditLimit) * 100 : null;

/** Overdue first, then by due date; the cards with nothing to pay at the end. */
export function byUrgency(cards: CreditCard[]): CreditCard[] {
  const rank = ({ status: { statement } }: CreditCard) =>
    (statement.isOverdue ? '0' : statement.remaining.total > 0 ? '1' : '2') + statement.dueDate;
  return [...cards].sort((a, b) => rank(a).localeCompare(rank(b)));
}

/** What a card asks for first: its statement, or the one that is still to close. */
export const nextToPay = ({ toPayNow, bill }: ProjectedCard): string => (toPayNow.amount > 0 ? toPayNow.dueDate : bill.dueDate);

/**
 * Until when paying avoids what a statement charges. A statement charges for the one before it, so the bill
 * of the month still depends on what is to pay now, and the next one on that bill. Null when it is too late.
 */
export function payChargeBy({ toPayNow, bill }: ProjectedCard, closingDate: string, asOf: string): string | null {
  const by = closingDate === bill.closingDate ? toPayNow.dueDate : bill.dueDate;
  return by < asOf ? null : by;
}

/** `2029-08` as printed on a card: `08/29`. */
export function expiryLabel(expiry: string | null | undefined): string | null {
  return expiry ? `${expiry.slice(5, 7)}/${expiry.slice(2, 4)}` : null;
}
