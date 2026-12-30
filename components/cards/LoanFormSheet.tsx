import { useState } from 'react';
import { Button, Field, Notice, Sheet, Text } from '@/components/primitives';
import { useDayLabel } from '@/hooks/use-day-label';
import { useDecimalInput } from '@/hooks/use-decimal-input';
import { useSaveCreditCard } from '@/hooks/use-credit-cards';
import { useOpening } from '@/hooks/use-opening';
import { errorMessage } from '@/lib/api-error';
import { formToLoan, loanToForm, validateLoanForm, type LoanFormValues } from '@/lib/card-form';
import { useTranslation } from '@/lib/i18n';
import type { CreditCard } from '@/types';
import { MoneyText } from './fields';

export interface LoanFormTarget {
  card: CreditCard;
  /** Position in the card's loans; null adds one. */
  index: number | null;
}

export interface LoanFormSheetProps {
  target: LoanFormTarget | null;
  onClose: () => void;
}

const wholeNumber = (text: string) => text.replace(/\D/g, '').slice(0, 3);

export function LoanFormSheet({ target, onClose }: LoanFormSheetProps) {
  const opening = useOpening(target !== null);
  if (opening === 0) return null;
  return <LoanForm key={opening} target={target} onClose={onClose} />;
}

function LoanForm({ target, onClose }: LoanFormSheetProps) {
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const sanitizeDecimal = useDecimalInput();
  const save = useSaveCreditCard();
  // Kept while the sheet leaves the screen.
  const [{ card, index }] = useState(target!);
  const [initial] = useState(() => loanToForm(index === null ? undefined : card.loans[index]));
  const [values, setValues] = useState<LoanFormValues>(initial);
  const [isTried, setTried] = useState(false);
  const errors = isTried ? validateLoanForm(values) : {};

  const field = (name: keyof LoanFormValues, clean = (text: string) => text) => ({
    value: values[name],
    onChangeText: (text: string) => setValues((current) => ({ ...current, [name]: clean(text) })),
    error: errors[name] && t(`cards.errors.${errors[name]}`),
  });

  const submit = () => {
    setTried(true);
    if (Object.keys(validateLoanForm(values)).length > 0) return;
    const loan = formToLoan(values);
    const loans = index === null ? [...card.loans, loan] : card.loans.map((l, i) => (i === index ? loan : l));
    save.mutate({ id: card.id, updates: { loans } }, { onSuccess: onClose });
  };

  return (
    <Sheet
      visible={target !== null}
      onClose={onClose}
      isUnsaved={target !== null && JSON.stringify(values) !== JSON.stringify(initial)}
      title={t(index === null ? 'cards.addLoan' : 'cards.editLoan')}
      footer={<Button label={t('common.save')} busy={save.isPending} onPress={submit} style={{ flex: 1 }} />}
    >
      {save.isError && (
        <Notice kind="bad" live title={t('cards.form.saveError')}>
          {errorMessage(save.error, t)}
        </Notice>
      )}
      <Field label={t('cards.form.loanName')} placeholder={t('cards.form.loanNamePlaceholder')} maxLength={60} {...field('name')} />
      <MoneyText label={t('cards.form.loanAmount')} {...field('amount')} />
      <Field label={t('cards.form.loanRate')} placeholder="0" keyboardType="decimal-pad" maxLength={7} {...field('annualRate', sanitizeDecimal)} />
      <Field label={t('cards.form.loanPayments')} placeholder="12" keyboardType="number-pad" {...field('payments', wholeNumber)} />
      <Field
        label={t('cards.form.loanBilled', { date: dayLabel(card.statement.closingDate) })}
        placeholder="0"
        keyboardType="number-pad"
        {...field('paymentsBilled', wholeNumber)}
      />
      <Text size="label" tone="dim">
        {t('cards.form.loanHelp')}
      </Text>
    </Sheet>
  );
}
