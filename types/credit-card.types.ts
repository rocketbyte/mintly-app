/** Mirrors the `/credit-cards` contract, which mywallet owns. Days are `YYYY-MM-DD`. */

export const CARD_NETWORKS = [
  'visa', 'mastercard', 'amex', 'discover', 'diners', 'jcb', 'unionpay', 'other',
] as const;
export type CardNetwork = (typeof CARD_NETWORKS)[number];

/** `rate` is a percent a year on the days it applies; `fixed` is an amount per cycle. */
export interface CardFee {
  type: 'rate' | 'fixed';
  value: number;
}

export interface CardStatement {
  closingDate: string;
  /** Balance without interest and fees. */
  principal: number;
  interestAndFees: number;
  /** The part of `principal` that earlier minimum payments left unpaid. */
  overduePrincipal: number;
}

export interface CardLoan {
  name?: string;
  amount: number;
  /** Percent a year; 0 for a zero-interest plan. */
  annualRate: number;
  payments: number;
  /** Instalments billed up to and including the entered statement. */
  paymentsBilled: number;
}

/** What the bank shows today: either what is owed or what is left to spend. */
export interface CardBalanceInput {
  owed?: number;
  available?: number;
  /** The part that is interest and fees, when the statement is not sent. */
  interestAndFees?: number;
}

/** Everything the user enters about a card. Never the full number, code or PIN. */
export interface CreditCardDraft {
  name: string;
  network: CardNetwork;
  lastFour: string;
  issuer?: string | null;
  cardholderName?: string | null;
  /** `YYYY-MM`. */
  expiry?: string | null;
  /** `#RRGGBB`. */
  color?: string | null;
  creditLimit: number;
  /** Percent a year. */
  annualInterestRate: number;
  statementDay: number;
  paymentDueDay: number;
  /** Share of the current principal in the minimum payment; the server defaults to 1/12. */
  minimumPaymentShare?: number;
  lateFee?: CardFee | null;
  overLimitFee?: CardFee | null;
  /** The latest statement; optional when `balance` is sent. */
  statement?: CardStatement;
  balance?: CardBalanceInput;
  loans?: CardLoan[];
}

export type CreditCardUpdate = Partial<CreditCardDraft>;

export interface CardCharges {
  interest: number;
  lateFee: number;
  overLimitFee: number;
  loanInterest: number;
  total: number;
}

/** What the card owes today, computed by the server. */
export interface CreditCardStatus {
  statement: {
    closingDate: string;
    dueDate: string;
    nextClosingDate: string;
    /** True when it was rolled forward instead of entered. */
    isEstimated: boolean;
    /** The part of the statement that earlier minimum payments left unpaid. */
    overduePrincipal: number;
    /** Paying this by the due date avoids interest. */
    fullAmount: number;
    minimumPayment: number;
    /** Payments and refunds since the statement closed. */
    paid: number;
    remaining: { total: number; interestAndFees: number; principal: number };
    remainingMinimum: number;
    /** A minimum payment, this statement's or an earlier one's, was missed and is still owed. */
    isOverdue: boolean;
  };
  /** Everything owed today, later purchases included. Negative means a credit. */
  balance: { total: number; interestAndFees: number; principal: number };
  availableCredit: number;
  overLimit: { excess: number; paymentToLimit: number; daysOver: number; feeToDate: number };
  /** What the next statement will charge if nothing more is paid. */
  expectedCharges: CardCharges;
  /** Same order as the card's `loans`. */
  loans: {
    paymentsBilled: number;
    outstanding: number;
    nextInstalment: { principal: number; interest: number } | null;
  }[];
}

export interface CreditCard extends Omit<CreditCardDraft, 'balance'> {
  id: string;
  statement: CardStatement;
  /** The last balance entered; null when the card starts from its statement. */
  balance: { asOf: string; owed: number; isStatementKnown: boolean } | null;
  minimumPaymentShare: number;
  loans: CardLoan[];
  status: CreditCardStatus;
}

/** What a payment would do (`GET /credit-cards/:id/payment-preview`). */
export interface PaymentPreview {
  amount: number;
  toInterestAndFees: number;
  toPrincipal: number;
  /** Money beyond the whole debt; it becomes a credit balance. */
  excess: number;
  remainingStatement: number;
  remainingBalance: number;
  coversMinimum: boolean;
  expectedCharges: CardCharges;
}

/** What a way of paying adds and leaves over the months of a projection. */
export interface ProjectedTotals {
  /** Of the card, without the interest of its loans. */
  interest: number;
  fees: number;
  loanInterest: number;
  paid: number;
  owedAtEnd: number;
}

export interface ProjectedChoice extends ProjectedTotals {
  /** After each statement. */
  byMonth: { closingDate: string; interest: number; fees: number; loanInterest: number; paid: number; owed: number }[];
}

export interface CardProjection {
  cardId: string;
  name: string;
  statement: { remaining: number; minimum: number; dueDate: string; isOverdue: boolean };
  full: ProjectedChoice;
  minimum: ProjectedChoice;
  none: ProjectedChoice;
}

/** `GET /credit-cards/projection`. A card that owes nothing and has no loans is not in it. */
export interface CardsProjection {
  asOf: string;
  currency: string;
  months: number;
  cards: CardProjection[];
  total: { full: ProjectedTotals; minimum: ProjectedTotals; none: ProjectedTotals };
}
