/**
 * Maps the card and loan forms to the `/credit-cards` contract. The form holds
 * what the bank shows today and on its statement; no cost is calculated here.
 */
import { expiryLabel } from '@/lib/card-figures';
import type { CardFee, CardLoan, CardNetwork, CreditCard, CreditCardDraft, CreditCardUpdate } from '@/types';

type FeeChoice = 'none' | CardFee['type'];

export interface CardFormValues {
  name: string;
  lastFour: string;
  creditLimit: string;
  annualInterestRate: string;
  statementDay: string;
  paymentDueDay: string;

  /** What the bank shows today, as `balanceKind` says; not asked for in a plain edit. */
  balance: string;
  balanceKind: 'owed' | 'available';

  /** `YYYY-MM-DD`, always on the statement day; empty until that day is valid. */
  closingDate: string;
  /** The balance as printed, interest and fees included. */
  statementBalance: string;
  statementCharges: string;
  overduePrincipal: string;

  network: CardNetwork;
  issuer: string;
  cardholderName: string;
  /** As printed on the card, `MM/YY`. */
  expiry: string;
  color: string | null;
  minimumPaymentPercent: string;
  lateFeeType: FeeChoice;
  lateFeeValue: string;
  overLimitFeeType: FeeChoice;
  overLimitFeeValue: string;
}

export interface LoanFormValues {
  name: string;
  amount: string;
  annualRate: string;
  payments: string;
  paymentsBilled: string;
}

/** Why a field is wrong; each has a message under `cards.errors`. */
export type FormError =
  | 'name' | 'lastFour' | 'positive' | 'percent' | 'day' | 'expiry' | 'share' | 'balance'
  | 'today' | 'chargesTooHigh' | 'overdueTooHigh' | 'cardNumber' | 'payments' | 'billed' | 'billedTooHigh';

export type FormErrors<T> = Partial<Record<keyof T, FormError>>;

const CLOSING_DATES_OFFERED = 3;
const DEFAULT_MINIMUM_SHARE = 1 / 12;
const MAX_AMOUNT = 1e10;
const MAX_PERCENT = 1000;
const MAX_LOAN_PAYMENTS = 360;
/** No text on a card needs this many digits, so it is a card number. */
const CARD_NUMBER_DIGITS = 12;

const round2 = (value: number) => Math.round(value * 100) / 100;

const STATEMENT_AMOUNTS = ['statementBalance', 'statementCharges', 'overduePrincipal'] as const;

// ---- statement dates -------------------------------------------------------

/** `dayOfMonth` in a month (0-based, may overflow), or that month's last day. */
function dayInMonth(year: number, month: number, dayOfMonth: number): string {
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(dayOfMonth, lastDay))).toISOString().slice(0, 10);
}

/**
 * The latest days a statement closed, newest first. Today is left out: the server
 * counts payments from the day after a statement closes, so one made today would be lost.
 */
export function closingDateOptions(statementDay: number, today: string): string[] {
  const [year, month] = today.split('-').map(Number);
  return Array.from({ length: CLOSING_DATES_OFFERED + 1 }, (_, back) =>
    dayInMonth(year, month - 1 - back, statementDay),
  )
    .filter((day) => day < today)
    .slice(0, CLOSING_DATES_OFFERED);
}

export const dayOf = (text: string): number | null => {
  const day = Number(text);
  return /^\d{1,2}$/.test(text) && day >= 1 && day <= 31 ? day : null;
};

/**
 * Picks the statement being entered. Another statement has other amounts, so
 * when editing they are asked for again; going back restores the entered ones.
 */
export function withClosingDate(values: CardFormValues, closingDate: string, card?: CreditCard): CardFormValues {
  if (!card || closingDate === values.closingDate) return { ...values, closingDate };
  const entered = cardToForm(card);
  const amounts = closingDate === entered.closingDate ? entered : emptyCardForm();
  const next = { ...values, closingDate };
  for (const field of STATEMENT_AMOUNTS) next[field] = amounts[field];
  return next;
}

/** Every closing date derives from the statement day, so both change together. */
export function withStatementDay(
  values: CardFormValues,
  statementDay: string,
  today: string,
  card?: CreditCard,
): CardFormValues {
  const day = dayOf(statementDay);
  const next = { ...values, statementDay };
  if (day === null) return withClosingDate(next, '', card);
  if (day === card?.statementDay) return withClosingDate(next, card.statement.closingDate, card);
  return withClosingDate(next, closingDateOptions(day, today)[0], card);
}

// ---- card ------------------------------------------------------------------

export function emptyCardForm(): CardFormValues {
  return {
    name: '',
    lastFour: '',
    creditLimit: '',
    annualInterestRate: '',
    statementDay: '',
    paymentDueDay: '',
    balance: '',
    balanceKind: 'owed',
    closingDate: '',
    statementBalance: '',
    statementCharges: '',
    overduePrincipal: '',
    network: 'other',
    issuer: '',
    cardholderName: '',
    expiry: '',
    color: null,
    minimumPaymentPercent: '',
    lateFeeType: 'none',
    lateFeeValue: '',
    overLimitFeeType: 'none',
    overLimitFeeValue: '',
  };
}

export function cardToForm(card: CreditCard): CardFormValues {
  const { statement } = card;
  const isKnown = card.balance?.isStatementKnown !== false;
  return {
    ...emptyCardForm(),
    name: card.name,
    lastFour: card.lastFour,
    creditLimit: String(card.creditLimit),
    annualInterestRate: String(card.annualInterestRate),
    statementDay: String(card.statementDay),
    paymentDueDay: String(card.paymentDueDay),
    closingDate: statement.closingDate,
    ...(isKnown && {
      statementBalance: String(round2(statement.principal + statement.interestAndFees)),
      statementCharges: String(statement.interestAndFees),
      overduePrincipal: String(statement.overduePrincipal),
    }),
    network: card.network,
    issuer: card.issuer ?? '',
    cardholderName: card.cardholderName ?? '',
    expiry: expiryLabel(card.expiry) ?? '',
    color: card.color ?? null,
    minimumPaymentPercent: String(round2(card.minimumPaymentShare * 100)),
    lateFeeType: card.lateFee?.type ?? 'none',
    lateFeeValue: card.lateFee ? String(card.lateFee.value) : '',
    overLimitFeeType: card.overLimitFee?.type ?? 'none',
    overLimitFeeValue: card.overLimitFee ? String(card.overLimitFee.value) : '',
  };
}

/** `08/29` as the server keeps it; null while it is not a month and a year. */
export const expiryOf = (label: string): string | null =>
  /^\d{2}\/\d{2}$/.test(label) ? `20${label.slice(3)}-${label.slice(0, 2)}` : null;

const inRange = (text: string, min: number, max: number) =>
  text !== '' && Number(text) >= min && Number(text) <= max;
const isPositive = (text: string) => inRange(text, 0.01, MAX_AMOUNT);
const isWhole = (text: string, min: number, max: number) => /^\d+$/.test(text) && inRange(text, min, max);
const holdsCardNumber = (text: string) => text.replace(/\D/g, '').length >= CARD_NUMBER_DIGITS;

/** What is owed today, as the user entered it. */
const owedToday = ({ balance, balanceKind, creditLimit }: CardFormValues) =>
  balanceKind === 'owed' ? Number(balance) : Number(creditLimit) - Number(balance);

/** `card` is the one being edited, if any. A new card always asks for today's balance. */
export function validateCardForm(
  values: CardFormValues,
  card?: CreditCard,
  asksBalance = !card,
): FormErrors<CardFormValues> {
  const errors: FormErrors<CardFormValues> = {};

  if (!values.name.trim()) errors.name = 'name';
  for (const field of ['name', 'issuer', 'cardholderName'] as const) {
    if (holdsCardNumber(values[field])) errors[field] = 'cardNumber';
  }
  if (!/^\d{4}$/.test(values.lastFour)) errors.lastFour = 'lastFour';
  if (!isPositive(values.creditLimit)) errors.creditLimit = 'positive';
  if (!inRange(values.annualInterestRate, 0, MAX_PERCENT)) errors.annualInterestRate = 'percent';
  if (dayOf(values.statementDay) === null) errors.statementDay = 'day';
  if (dayOf(values.paymentDueDay) === null) errors.paymentDueDay = 'day';

  if (asksBalance && !inRange(values.balance, 0, MAX_AMOUNT)) errors.balance = 'today';

  // Next to today's balance the statement is optional. Alone, on another statement of
  // an existing card, a blank is more likely forgotten and would erase the debt.
  const isAnotherStatement = !!card && !asksBalance && values.closingDate !== card.statement.closingDate;
  const hasStatement = values.statementBalance !== '' || !asksBalance;
  const balance = hasStatement ? Number(values.statementBalance) : owedToday(values);
  const principal = round2(balance - Number(values.statementCharges));
  if (isAnotherStatement && values.statementBalance === '' && !errors.statementDay) errors.statementBalance = 'balance';
  else if (!inRange(values.statementBalance || '0', 0, MAX_AMOUNT)) errors.statementBalance = 'balance';
  else if (Number(values.statementCharges) !== 0 && !(principal >= 0)) errors.statementCharges = 'chargesTooHigh';
  else if (hasStatement && !(Number(values.overduePrincipal) <= principal)) errors.overduePrincipal = 'overdueTooHigh';

  if (values.expiry && !/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.expiry)) errors.expiry = 'expiry';
  if (values.minimumPaymentPercent && !inRange(values.minimumPaymentPercent, 0.01, 100)) {
    errors.minimumPaymentPercent = 'share';
  }
  for (const fee of ['lateFee', 'overLimitFee'] as const) {
    const type = values[`${fee}Type`];
    const value = values[`${fee}Value`];
    if (type === 'rate' && !inRange(value, 0.01, MAX_PERCENT)) errors[`${fee}Value`] = 'positive';
    if (type === 'fixed' && !isPositive(value)) errors[`${fee}Value`] = 'positive';
  }
  return errors;
}

const optionalText = (text: string) => text.trim() || null;
const feeOf = (type: FeeChoice, value: string): CardFee | null =>
  type === 'none' ? null : { type, value: Number(value) };

/** The request for a valid form. Loans have their own form and are left out. */
export function formToDraft(values: CardFormValues): CreditCardDraft {
  const interestAndFees = Number(values.statementCharges);
  const hasBalance = values.balance !== '';
  const hasStatement = values.statementBalance !== '' || !hasBalance;
  return {
    name: values.name.trim(),
    network: values.network,
    lastFour: values.lastFour,
    issuer: optionalText(values.issuer),
    cardholderName: optionalText(values.cardholderName),
    expiry: expiryOf(values.expiry),
    color: values.color,
    creditLimit: Number(values.creditLimit),
    annualInterestRate: Number(values.annualInterestRate),
    statementDay: Number(values.statementDay),
    paymentDueDay: Number(values.paymentDueDay),
    // Left out when blank, so the server's default applies.
    minimumPaymentShare: values.minimumPaymentPercent ? Number(values.minimumPaymentPercent) / 100 : undefined,
    lateFee: feeOf(values.lateFeeType, values.lateFeeValue),
    overLimitFee: feeOf(values.overLimitFeeType, values.overLimitFeeValue),
    ...(hasStatement && {
      statement: {
        closingDate: values.closingDate,
        principal: round2(Number(values.statementBalance) - interestAndFees),
        interestAndFees,
        overduePrincipal: Number(values.overduePrincipal),
      },
    }),
    ...(hasBalance && {
      balance: {
        [values.balanceKind]: Number(values.balance),
        ...(!hasStatement && values.statementCharges !== '' && { interestAndFees }),
      },
    }),
  };
}

/**
 * Only what the user changed. An unchanged field could otherwise overwrite the
 * stored value with a rounded one, such as a minimum share of 1/12.
 */
export function formToUpdate(values: CardFormValues, card: CreditCard): CreditCardUpdate {
  const before = formToDraft(cardToForm(card));
  const after = formToDraft(values);
  // A patch cannot unset a field, so clearing the share sends the default itself.
  after.minimumPaymentShare ??= DEFAULT_MINIMUM_SHARE;
  const changed = (Object.keys(after) as (keyof CreditCardDraft)[]).filter(
    (key) => after[key] !== undefined && JSON.stringify(after[key]) !== JSON.stringify(before[key]),
  );
  return Object.fromEntries(changed.map((key) => [key, after[key]]));
}

// ---- loan ------------------------------------------------------------------

export function loanToForm(loan?: CardLoan): LoanFormValues {
  return {
    name: loan?.name ?? '',
    amount: loan ? String(loan.amount) : '',
    annualRate: loan ? String(loan.annualRate) : '',
    payments: loan ? String(loan.payments) : '',
    paymentsBilled: loan ? String(loan.paymentsBilled) : '',
  };
}

export function validateLoanForm(values: LoanFormValues): FormErrors<LoanFormValues> {
  const errors: FormErrors<LoanFormValues> = {};
  if (holdsCardNumber(values.name)) errors.name = 'cardNumber';
  if (!isPositive(values.amount)) errors.amount = 'positive';
  if (!inRange(values.annualRate, 0, MAX_PERCENT)) errors.annualRate = 'percent';
  if (!isWhole(values.payments, 1, MAX_LOAN_PAYMENTS)) errors.payments = 'payments';
  if (!isWhole(values.paymentsBilled, 0, MAX_LOAN_PAYMENTS)) errors.paymentsBilled = 'billed';
  else if (!errors.payments && Number(values.paymentsBilled) > Number(values.payments)) {
    errors.paymentsBilled = 'billedTooHigh';
  }
  return errors;
}

export function formToLoan(values: LoanFormValues): CardLoan {
  const name = values.name.trim();
  return {
    ...(name && { name }),
    amount: Number(values.amount),
    annualRate: Number(values.annualRate),
    payments: Number(values.payments),
    paymentsBilled: Number(values.paymentsBilled),
  };
}
