import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { FormField } from '@/components/cards/fields';
import { FormSheet } from '@/components/cards/FormSheet';
import { useThemeColors } from '@/constants/theme';
import { useDayLabel } from '@/hooks/use-day-label';
import { useDecimalInput } from '@/hooks/use-decimal-input';
import { useSaveCreditCard } from '@/hooks/use-credit-cards';
import { formToLoan, loanToForm, validateLoanForm, type FormErrors, type LoanFormValues } from '@/lib/card-form';
import { useTranslation } from '@/lib/i18n';
import type { CreditCard } from '@/types';

export interface LoanFormTarget {
  card: CreditCard;
  /** Position in the card's loans; null adds one. */
  index: number | null;
}

interface LoanFormSheetProps {
  target: LoanFormTarget | null;
  isDark: boolean;
  onClose: () => void;
}

const wholeNumber = (text: string) => text.replace(/\D/g, '').slice(0, 3);

export function LoanFormSheet({ target, isDark, onClose }: LoanFormSheetProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const sanitizeDecimal = useDecimalInput();
  const save = useSaveCreditCard();
  const [values, setValues] = useState<LoanFormValues>(() => loanToForm());
  const [errors, setErrors] = useState<FormErrors<LoanFormValues>>({});
  const isEdit = target !== null && target.index !== null;

  // Start clean each time the sheet opens.
  useEffect(() => {
    if (!target) return;
    setValues(loanToForm(target.index === null ? undefined : target.card.loans[target.index]));
    setErrors({});
    save.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const field = (name: keyof LoanFormValues, clean: (text: string) => string = (text) => text) => ({
    value: values[name],
    onChangeText: (text: string) => {
      const next = { ...values, [name]: clean(text) };
      setValues(next);
      // Once shown, messages follow the typing.
      if (Object.keys(errors).length > 0) setErrors(validateLoanForm(next));
    },
    error: errors[name] && t(`cards.errors.${errors[name]}`),
    isDark,
  });

  const handleSubmit = () => {
    if (!target || save.isPending) return;
    const found = validateLoanForm(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const { card, index } = target;
    const loan = formToLoan(values);
    const loans = index === null ? [...card.loans, loan] : card.loans.map((l, i) => (i === index ? loan : l));
    save.mutate({ id: card.id, updates: { loans } }, { onSuccess: onClose });
  };

  return (
    <FormSheet
      visible={target !== null}
      title={isEdit ? t('cards.editLoan') : t('cards.addLoan')}
      submitLabel={t('common.save')}
      submitting={save.isPending}
      error={save.isError ? t('cards.form.saveError') : undefined}
      isDark={isDark}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <FormField label={t('cards.form.loanName')} placeholder={t('cards.form.loanNamePlaceholder')} maxLength={60} {...field('name')} />
      <FormField label={t('cards.form.loanAmount')} placeholder="0.00" keyboardType="decimal-pad" maxLength={13} {...field('amount', sanitizeDecimal)} />
      <FormField label={t('cards.form.loanRate')} placeholder="0" keyboardType="decimal-pad" maxLength={7} {...field('annualRate', sanitizeDecimal)} />
      <FormField label={t('cards.form.loanPayments')} placeholder="12" keyboardType="number-pad" {...field('payments', wholeNumber)} />
      <FormField
        label={t('cards.form.loanBilled', { date: target ? dayLabel(target.card.statement.closingDate) : '' })}
        placeholder="0"
        keyboardType="number-pad"
        {...field('paymentsBilled', wholeNumber)}
      />
      <Text style={[styles.help, { color: c.dim }]}>{t('cards.form.loanHelp')}</Text>
    </FormSheet>
  );
}

const styles = StyleSheet.create({
  help: { fontSize: 12, fontFamily: 'Inter', lineHeight: 17 },
});
