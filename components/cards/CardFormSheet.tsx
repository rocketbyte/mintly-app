import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ChoiceChips, FormField } from '@/components/cards/fields';
import { FormSheet } from '@/components/cards/FormSheet';
import { NETWORK_NAMES } from '@/components/cards/CardVisual';
import { useThemeColors } from '@/constants/theme';
import { useDayLabel } from '@/hooks/use-day-label';
import { useDecimalInput } from '@/hooks/use-decimal-input';
import { useSaveCreditCard } from '@/hooks/use-credit-cards';
import {
  cardToForm,
  closingDateOptions,
  dayOf,
  emptyCardForm,
  formToDraft,
  formToUpdate,
  validateCardForm,
  withClosingDate,
  withStatementDay,
  type CardFormValues,
  type FormErrors,
} from '@/lib/card-form';
import { useTranslation } from '@/lib/i18n';
import { toIsoDate } from '@/lib/period';
import { CARD_NETWORKS, type CreditCard } from '@/types';

/** Dark enough for white text. */
const CARD_COLORS = [
  { key: 'graphite', value: '#33413B' },
  { key: 'blue', value: '#1F3A5F' },
  { key: 'purple', value: '#5B3A8C' },
  { key: 'red', value: '#8C2F39' },
  { key: 'brown', value: '#7A4B1E' },
  { key: 'green', value: '#0B6B4C' },
] as const;

/** Fields under "More details"; an error in one opens it. */
const DETAIL_FIELDS: (keyof CardFormValues)[] = [
  'overduePrincipal', 'issuer', 'cardholderName', 'expiry', 'minimumPaymentPercent', 'lateFeeValue', 'overLimitFeeValue',
];

const FEE_TYPES = ['none', 'rate', 'fixed'] as const;

const digits = (text: string, max: number) => text.replace(/\D/g, '').slice(0, max);
/** Types the slash of `MM/YY`. */
const expiryInput = (text: string) => {
  const all = digits(text, 4);
  return all.length > 2 ? `${all.slice(0, 2)}/${all.slice(2)}` : all;
};

export type CardFormTarget = { mode: 'new' } | { mode: 'edit' | 'balance'; card: CreditCard };

interface CardFormSheetProps {
  /** What to edit, or null when closed. `balance` only asks for what the bank shows today. */
  target: CardFormTarget | null;
  isDark: boolean;
  onClose: () => void;
  onSaved: (card: CreditCard) => void;
}

function initialValues(target: CardFormTarget, today: string): CardFormValues {
  if (target.mode === 'new') return emptyCardForm();
  const values = cardToForm(target.card);
  return target.mode === 'edit'
    ? values
    : withClosingDate(values, closingDateOptions(target.card.statementDay, today)[0], target.card);
}

export function CardFormSheet({ target, isDark, onClose, onSaved }: CardFormSheetProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const sanitizeDecimal = useDecimalInput();
  const save = useSaveCreditCard();
  const today = toIsoDate(new Date());

  const [values, setValues] = useState(emptyCardForm);
  const [errors, setErrors] = useState<FormErrors<CardFormValues>>({});
  const [showDetails, setShowDetails] = useState(false);
  const card = target && target.mode !== 'new' ? target.card : undefined;
  const isEdit = target?.mode === 'edit';
  const isBalance = target?.mode === 'balance';

  // Start clean each time the sheet opens.
  useEffect(() => {
    if (!target) return;
    setValues(initialValues(target, toIsoDate(new Date())));
    setErrors({});
    setShowDetails(false);
    save.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const update = (next: CardFormValues) => {
    setValues(next);
    // Once shown, messages follow the typing.
    if (Object.keys(errors).length > 0) setErrors(validateCardForm(next, card, !isEdit));
  };

  const handleSubmit = () => {
    if (save.isPending) return;
    const found = validateCardForm(values, card, !isEdit);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      if (DETAIL_FIELDS.some((field) => found[field])) setShowDetails(true);
      return;
    }
    if (!card) {
      save.mutate({ draft: formToDraft(values) }, { onSuccess: onSaved });
      return;
    }
    const updates = formToUpdate(values, card);
    if (Object.keys(updates).length === 0) onClose();
    else save.mutate({ id: card.id, updates }, { onSuccess: onSaved });
  };

  const field = (
    name: Exclude<keyof CardFormValues, 'network' | 'color' | 'balanceKind' | 'lateFeeType' | 'overLimitFeeType'>,
    clean: (text: string) => string = (text) => text,
  ) => ({
    value: values[name],
    onChangeText: (text: string) => update({ ...values, [name]: clean(text) }),
    error: errors[name] && t(`cards.errors.${errors[name]}`),
    isDark,
  });
  const amount = { keyboardType: 'decimal-pad', maxLength: 13 } as const;

  const statementDay = dayOf(values.statementDay);
  const closingDates = statementDay === null ? [] : closingDateOptions(statementDay, today);
  if (card && card.statementDay === statementDay && !closingDates.includes(card.statement.closingDate)) {
    closingDates.push(card.statement.closingDate);
  }

  return (
    <FormSheet
      visible={target !== null}
      title={isBalance ? t('cards.updateBalance') : isEdit ? t('cards.edit') : t('cards.add')}
      submitLabel={t('common.save')}
      submitting={save.isPending}
      error={save.isError ? t('cards.form.saveError') : undefined}
      isDark={isDark}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      {!isBalance && (
        <>
          <FormField label={t('cards.form.name')} placeholder={t('cards.form.namePlaceholder')} maxLength={60} {...field('name')} />
          <FormField
            label={t('cards.form.lastFour')}
            help={t('cards.form.noNumber')}
            placeholder="0000"
            keyboardType="number-pad"
            maxLength={4}
            {...field('lastFour', (text) => digits(text, 4))}
          />
          <FormField label={t('cards.form.creditLimit')} placeholder="0.00" {...amount} {...field('creditLimit', sanitizeDecimal)} />
          <FormField label={t('cards.form.annualInterestRate')} placeholder="60" {...amount} {...field('annualInterestRate', sanitizeDecimal)} />
          <View style={styles.pair}>
            <View style={styles.half}>
              <FormField
                label={t('cards.form.statementDay')}
                placeholder={t('cards.form.dayPlaceholder')}
                keyboardType="number-pad"
                {...field('statementDay')}
                onChangeText={(text) => update(withStatementDay(values, digits(text, 2), today, card))}
              />
            </View>
            <View style={styles.half}>
              <FormField
                label={t('cards.form.paymentDueDay')}
                placeholder={t('cards.form.dayPlaceholder')}
                keyboardType="number-pad"
                {...field('paymentDueDay', (text) => digits(text, 2))}
              />
            </View>
          </View>
        </>
      )}

      {!isEdit && (
        <>
          <ChoiceChips
            label={t('cards.form.today')}
            options={[
              { value: 'owed', label: t('cards.form.owed') },
              { value: 'available', label: t('cards.form.available') },
            ]}
            value={values.balanceKind}
            onChange={(balanceKind) => update({ ...values, balanceKind })}
            isDark={isDark}
          />
          <FormField
            label={t(values.balanceKind === 'owed' ? 'cards.form.owedToday' : 'cards.form.availableToday')}
            help={t('cards.form.todayHelp')}
            placeholder="0.00"
            {...amount}
            {...field('balance', sanitizeDecimal)}
          />
          {closingDates.length > 0 && (
            <FormField
              label={t('cards.form.balanceAtClosing', { date: dayLabel(values.closingDate) })}
              help={t('cards.form.balanceAtClosingHelp')}
              placeholder="0.00"
              {...amount}
              {...field('statementBalance', sanitizeDecimal)}
            />
          )}
          <FormField label={t('cards.form.chargesOptional')} placeholder="0.00" {...amount} {...field('statementCharges', sanitizeDecimal)} />
        </>
      )}

      {isEdit && closingDates.length > 0 && (
        <>
          <View>
            <Text style={[styles.section, { color: c.ink }]}>{t('cards.form.statement')}</Text>
            <Text style={[styles.help, { color: c.dim }]}>
              {t('cards.form.statementEditHelp')}
            </Text>
          </View>
          <ChoiceChips
            label={t('cards.form.closingDate')}
            options={closingDates.map((day) => ({ value: day, label: dayLabel(day) }))}
            value={values.closingDate}
            onChange={(day) => update(withClosingDate(values, day, card))}
            isDark={isDark}
          />
          <FormField label={t('cards.form.statementBalance')} placeholder="0.00" {...amount} {...field('statementBalance', sanitizeDecimal)} />
          <FormField label={t('cards.form.statementCharges')} placeholder="0.00" {...amount} {...field('statementCharges', sanitizeDecimal)} />
        </>
      )}

      {!isBalance && (
        <Pressable onPress={() => setShowDetails(!showDetails)} role="button" aria-expanded={showDetails} style={styles.more}>
          <Text style={[styles.moreText, { color: c.accent }]}>{t('cards.form.moreDetails')} {showDetails ? '−' : '+'}</Text>
        </Pressable>
      )}

      {showDetails && (
        <>
          <ChoiceChips
            label={t('cards.form.network')}
            options={CARD_NETWORKS.map((network) => ({
              value: network,
              label: network === 'other' ? t('cards.form.otherNetwork') : NETWORK_NAMES[network],
            }))}
            value={values.network}
            onChange={(network) => update({ ...values, network })}
            isDark={isDark}
          />
          <FormField label={t('cards.form.issuer')} maxLength={60} {...field('issuer')} />
          <FormField label={t('cards.form.cardholderName')} maxLength={60} autoCapitalize="words" {...field('cardholderName')} />
          <FormField label={t('cards.form.expiry')} placeholder="08/29" keyboardType="number-pad" {...field('expiry', expiryInput)} />
          <ChoiceChips
            label={t('cards.form.color')}
            options={CARD_COLORS.map(({ key, value }) => ({ value, label: t(`cards.colors.${key}`) }))}
            value={values.color as (typeof CARD_COLORS)[number]['value'] | null}
            onChange={(color) => update({ ...values, color })}
            isDark={isDark}
          />
          {closingDates.length > 0 && values.statementBalance !== '' && (
            <FormField label={t('cards.form.overduePrincipal')} placeholder="0.00" {...amount} {...field('overduePrincipal', sanitizeDecimal)} />
          )}
          <FormField
            label={t('cards.form.minimumPaymentPercent')}
            help={t('cards.form.minimumPaymentHelp')}
            placeholder="8.33"
            {...amount}
            {...field('minimumPaymentPercent', sanitizeDecimal)}
          />
          {(['lateFee', 'overLimitFee'] as const).map((fee) => {
            const type = values[`${fee}Type`];
            const typeLabel = { none: t('cards.form.feeNone'), rate: t('cards.form.feeRate'), fixed: t('cards.form.feeFixed') };
            return (
              <React.Fragment key={fee}>
                <ChoiceChips
                  label={t(`cards.form.${fee}`)}
                  options={FEE_TYPES.map((value) => ({ value, label: typeLabel[value] }))}
                  value={type}
                  onChange={(value) => update({ ...values, [`${fee}Type`]: value })}
                  isDark={isDark}
                />
                {type !== 'none' && (
                  <FormField
                    label={t('cards.form.feeValue', { fee: t(`cards.form.${fee}`), type: typeLabel[type] })}
                    placeholder="0.00"
                    {...amount}
                    {...field(`${fee}Value`, sanitizeDecimal)}
                  />
                )}
              </React.Fragment>
            );
          })}
        </>
      )}
    </FormSheet>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1, minWidth: 0 },
  section: { fontSize: 15, fontFamily: 'InterSemiBold', marginTop: 6 },
  help: { fontSize: 12, fontFamily: 'Inter', lineHeight: 17, marginTop: 2 },
  more: { minHeight: 36, justifyContent: 'center' },
  moreText: { fontSize: 14, fontFamily: 'InterSemiBold' },
});
