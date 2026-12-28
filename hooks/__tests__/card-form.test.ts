import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  cardToForm,
  closingDateOptions,
  emptyCardForm,
  formToDraft,
  formToLoan,
  formToUpdate,
  validateCardForm,
  validateLoanForm,
  withClosingDate,
  withStatementDay,
  type CardFormValues,
} from '@/lib/card-form';
import type { CreditCard } from '@/types';

const TODAY = '2026-05-20';

/** The seven fields a new card needs, as typed. */
const required = (over: Partial<CardFormValues> = {}): CardFormValues => ({
  ...withStatementDay(emptyCardForm(), '10', TODAY),
  name: ' Everyday ',
  lastFour: '4242',
  creditLimit: '100000',
  annualInterestRate: '60',
  paymentDueDay: '5',
  balance: '27500',
  ...over,
});

const card = {
  id: 'c1',
  name: 'Everyday',
  network: 'visa',
  lastFour: '4242',
  issuer: 'Bank',
  cardholderName: null,
  expiry: '2029-08',
  color: '#1F3A5F',
  creditLimit: 100000,
  annualInterestRate: 60,
  statementDay: 10,
  paymentDueDay: 5,
  minimumPaymentShare: 1 / 12,
  lateFee: { type: 'rate', value: 60 },
  overLimitFee: null,
  statement: { closingDate: '2026-03-10', principal: 50000, interestAndFees: 3000, overduePrincipal: 1000 },
  loans: [{ name: 'Fridge', amount: 12000, annualRate: 0, payments: 12, paymentsBilled: 3 }],
} as unknown as CreditCard;

test('the terms and the balance of today are enough for a card', () => {
  const values = required();
  assert.deepEqual(validateCardForm(values), {});
  assert.deepEqual(JSON.parse(JSON.stringify(formToDraft(values))), {
    name: 'Everyday',
    network: 'other',
    lastFour: '4242',
    issuer: null,
    cardholderName: null,
    expiry: null,
    color: null,
    creditLimit: 100000,
    annualInterestRate: 60,
    statementDay: 10,
    paymentDueDay: 5,
    lateFee: null,
    overLimitFee: null,
    balance: { owed: 27500 },
  });
});

test('each required field is asked for, and nothing else is', () => {
  assert.deepEqual(Object.keys(validateCardForm(emptyCardForm())).sort(), [
    'annualInterestRate', 'balance', 'creditLimit', 'lastFour', 'name', 'paymentDueDay', 'statementDay',
  ]);
});

test('the printed balance is split into principal and charges, to the cent', () => {
  const draft = formToDraft(required({ statementBalance: '100.10', statementCharges: '0.30', overduePrincipal: '20' }));
  assert.deepEqual(draft.statement, {
    closingDate: '2026-05-10', principal: 99.8, interestAndFees: 0.3, overduePrincipal: 20,
  });
});

test('today is sent as owed or available, with the statement when it is known', () => {
  const sent = (over: Partial<CardFormValues>) => {
    const { balance, statement } = formToDraft(required(over));
    return { balance, statement };
  };
  assert.deepEqual(sent({ balance: '22500', balanceKind: 'available', statementCharges: '1000' }), {
    balance: { available: 22500, interestAndFees: 1000 },
    statement: undefined,
  });
  assert.deepEqual(sent({ statementBalance: '21000', statementCharges: '1000' }), {
    balance: { owed: 27500 },
    statement: { closingDate: '2026-05-10', principal: 20000, interestAndFees: 1000, overduePrincipal: 0 },
  });
});

test('updating the balance of a card sends only that', () => {
  const values = { ...withClosingDate(cardToForm(card), '2026-05-10', card), balance: '0' };
  assert.deepEqual(validateCardForm(values, card, true), {});
  assert.deepEqual(formToUpdate(values, card), { balance: { owed: 0 } });
  assert.deepEqual(validateCardForm({ ...values, balance: '' }, card, true), { balance: 'today' });
});

test('a card that only knows its balance does not show a statement of 0', () => {
  const fromBalance = {
    ...card,
    statement: { closingDate: '2026-05-10', principal: 0, interestAndFees: 0, overduePrincipal: 0 },
    balance: { asOf: '2026-05-20T12:00:00Z', owed: 27500, isStatementKnown: false },
  } as CreditCard;
  const values = cardToForm(fromBalance);
  assert.equal(values.statementBalance, '');
  assert.deepEqual(validateCardForm(values, fromBalance), {});
  assert.deepEqual(formToUpdate({ ...values, name: 'Travel' }, fromBalance), { name: 'Travel' });
});

test('optional details map to the contract', () => {
  const draft = formToDraft(
    required({
      network: 'mastercard',
      issuer: 'Bank',
      cardholderName: 'A. Person',
      expiry: '08/29',
      color: '#5B3A8C',
      minimumPaymentPercent: '5',
      lateFeeType: 'rate',
      lateFeeValue: '60',
      overLimitFeeType: 'fixed',
      overLimitFeeValue: '25',
    }),
  );
  assert.equal(draft.network, 'mastercard');
  assert.equal(draft.issuer, 'Bank');
  assert.equal(draft.cardholderName, 'A. Person');
  assert.equal(draft.expiry, '2029-08');
  assert.equal(draft.color, '#5B3A8C');
  assert.equal(draft.minimumPaymentShare, 0.05);
  assert.deepEqual(draft.lateFee, { type: 'rate', value: 60 });
  assert.deepEqual(draft.overLimitFee, { type: 'fixed', value: 25 });
});

test('wrong values are named before anything is sent', () => {
  const errors = (over: Partial<CardFormValues>) => validateCardForm(required(over));
  assert.deepEqual(errors({ lastFour: '424' }), { lastFour: 'lastFour' });
  assert.deepEqual(errors({ creditLimit: '0' }), { creditLimit: 'positive' });
  assert.deepEqual(errors({ creditLimit: '.' }), { creditLimit: 'positive' });
  assert.deepEqual(errors({ paymentDueDay: '32' }), { paymentDueDay: 'day' });
  assert.deepEqual(errors({ expiry: '13/29' }), { expiry: 'expiry' });
  assert.deepEqual(errors({ minimumPaymentPercent: '0' }), { minimumPaymentPercent: 'share' });
  assert.deepEqual(errors({ statementBalance: '10', statementCharges: '11' }), { statementCharges: 'chargesTooHigh' });
  assert.deepEqual(errors({ balance: '10', statementCharges: '11' }), { statementCharges: 'chargesTooHigh' });
  assert.deepEqual(errors({ balance: '99990', balanceKind: 'available', statementCharges: '11' }), {
    statementCharges: 'chargesTooHigh',
  });
  assert.deepEqual(errors({ statementBalance: '10', overduePrincipal: '11' }), { overduePrincipal: 'overdueTooHigh' });
  assert.deepEqual(errors({ lateFeeType: 'rate' }), { lateFeeValue: 'positive' });
});

test('a full card number never leaves the form', () => {
  assert.deepEqual(validateCardForm(required({ name: '4111 1111 1111 1111' })), { name: 'cardNumber' });
  assert.deepEqual(validateCardForm(required({ cardholderName: '4111-1111-1111-1111' })), { cardholderName: 'cardNumber' });
});

test('closing dates fall on the statement day, or the last day of a shorter month', () => {
  assert.deepEqual(closingDateOptions(31, '2026-03-05'), ['2026-02-28', '2026-01-31', '2025-12-31']);
  assert.deepEqual(closingDateOptions(19, TODAY), ['2026-05-19', '2026-04-19', '2026-03-19']);
});

test('a statement closing today is not offered: payments count from the day after it closes', () => {
  assert.deepEqual(closingDateOptions(20, TODAY), ['2026-04-20', '2026-03-20', '2026-02-20']);
  assert.equal(withStatementDay(emptyCardForm(), '20', TODAY).closingDate, '2026-04-20');
  assert.equal(withStatementDay(emptyCardForm(), '', TODAY).closingDate, '');
  assert.equal(withStatementDay(emptyCardForm(), '45', TODAY).closingDate, '');
});

test('an unchanged card sends nothing', () => {
  assert.deepEqual(formToUpdate(cardToForm(card), card), {});
});

test('an edit sends only what changed, so the loans and the statement stay put', () => {
  assert.deepEqual(formToUpdate({ ...cardToForm(card), name: 'Travel', issuer: '' }, card), {
    name: 'Travel',
    issuer: null,
  });
});

test('a newer statement needs its own amounts and is sent without loans', () => {
  const newer = withClosingDate(cardToForm(card), '2026-05-10', card);
  assert.equal(newer.statementBalance, '');
  assert.deepEqual(validateCardForm(newer, card), { statementBalance: 'balance' });

  const filled = { ...newer, statementBalance: '0' };
  assert.deepEqual(validateCardForm(filled, card), {});
  assert.deepEqual(formToUpdate(filled, card), {
    statement: { closingDate: '2026-05-10', principal: 0, interestAndFees: 0, overduePrincipal: 0 },
  });
  // Changing one's mind brings the entered amounts back.
  assert.deepEqual(withClosingDate(filled, '2026-03-10', card), cardToForm(card));
});

test('a new statement day brings a matching statement with it', () => {
  const moved = withStatementDay(cardToForm(card), '15', TODAY, card);
  assert.equal(moved.closingDate, '2026-05-15');
  const update = formToUpdate({ ...moved, statementBalance: '200' }, card);
  assert.deepEqual(update, {
    statementDay: 15,
    statement: { closingDate: '2026-05-15', principal: 200, interestAndFees: 0, overduePrincipal: 0 },
  });
  assert.deepEqual(withStatementDay(moved, '10', TODAY, card), cardToForm(card));
});

test('a loan maps to the contract and cannot have more payments billed than it has', () => {
  const values = { name: ' Fridge ', amount: '12000', annualRate: '0', payments: '12', paymentsBilled: '3' };
  assert.deepEqual(validateLoanForm(values), {});
  assert.deepEqual(formToLoan(values), { name: 'Fridge', amount: 12000, annualRate: 0, payments: 12, paymentsBilled: 3 });
  assert.equal('name' in formToLoan({ ...values, name: ' ' }), false);
  assert.deepEqual(validateLoanForm({ ...values, paymentsBilled: '13' }), { paymentsBilled: 'billedTooHigh' });
  assert.deepEqual(validateLoanForm({ name: '', amount: '', annualRate: '', payments: '', paymentsBilled: '' }), {
    amount: 'positive', annualRate: 'percent', payments: 'payments', paymentsBilled: 'billed',
  });
});
