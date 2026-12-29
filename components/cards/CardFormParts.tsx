import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import { Field, Text } from '@/components/primitives';
import { Segmented } from '@/components/primitives/Choice';
import { CARD_COLORS } from '@/constants/card-colors';
import { space } from '@/constants/theme';
import { useDayLabel } from '@/hooks/use-day-label';
import { useDecimalInput } from '@/hooks/use-decimal-input';
import { withClosingDate, withStatementDay, type CardFormValues } from '@/lib/card-form';
import { useTranslation } from '@/lib/i18n';
import type { Day } from '@/lib/period';
import { CARD_NETWORKS, type CreditCard } from '@/types';
import { NETWORK_NAMES } from './CardVisual';
import { ChoiceField, MoneyText } from './fields';

const FEE_TYPES = ['none', 'rate', 'fixed'] as const;

const digits = (text: string, max: number) => text.replace(/\D/g, '').slice(0, max);
/** Types the slash of `MM/YY`. */
const expiryInput = (text: string) => {
  const all = digits(text, 4);
  return all.length > 2 ? `${all.slice(0, 2)}/${all.slice(2)}` : all;
};

type TextFieldName = Exclude<
  keyof CardFormValues,
  'network' | 'color' | 'balanceKind' | 'lateFeeType' | 'overLimitFeeType' | 'closingDate'
>;

/** What each part of the form works on. */
export interface PartProps {
  values: CardFormValues;
  update: (next: CardFormValues) => void;
  /** The value of a text field, how it changes and what is wrong with it. */
  field: (name: TextFieldName, clean?: (text: string) => string) => {
    value: string;
    onChangeText: (text: string) => void;
    error?: string;
  };
  closingDates: Day[];
}

/** What the contract says: the limit, the rate and the two days of the month. */
export function Terms({ values, update, field, card, today }: PartProps & { card?: CreditCard; today: Day }) {
  const { t } = useTranslation();
  const sanitizeDecimal = useDecimalInput();
  return (
    <>
      <Field label={t('cards.form.name')} placeholder={t('cards.form.namePlaceholder')} maxLength={60} autoComplete="off" {...field('name')} />
      <Field
        label={t('cards.form.lastFour')}
        help={t('cards.form.noNumber')}
        placeholder="0000"
        keyboardType="number-pad"
        autoComplete="off"
        maxLength={4}
        {...field('lastFour', (text) => digits(text, 4))}
      />
      <MoneyText label={t('cards.form.creditLimit')} {...field('creditLimit')} />
      <Field
        label={t('cards.form.annualInterestRate')}
        placeholder="60"
        keyboardType="decimal-pad"
        maxLength={7}
        {...field('annualInterestRate', sanitizeDecimal)}
      />
      <View style={styles.pair}>
        <View style={styles.half}>
          <Field
            label={t('cards.form.statementDay')}
            placeholder={t('cards.form.dayPlaceholder')}
            keyboardType="number-pad"
            {...field('statementDay')}
            onChangeText={(text) => update(withStatementDay(values, digits(text, 2), today, card))}
          />
        </View>
        <View style={styles.half}>
          <Field
            label={t('cards.form.paymentDueDay')}
            placeholder={t('cards.form.dayPlaceholder')}
            keyboardType="number-pad"
            {...field('paymentDueDay', (text) => digits(text, 2))}
          />
        </View>
      </View>
    </>
  );
}

/** What the bank shows today, and the last statement when it is at hand. */
export function BalanceToday({ values, update, field, closingDates }: PartProps) {
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  return (
    <>
      <Segmented
        label={t('cards.form.today')}
        options={[
          { value: 'owed', label: t('cards.form.owed') },
          { value: 'available', label: t('cards.form.available') },
        ]}
        value={values.balanceKind}
        onChange={(balanceKind) => update({ ...values, balanceKind })}
      />
      <MoneyText
        label={t(values.balanceKind === 'owed' ? 'cards.form.owedToday' : 'cards.form.availableToday')}
        help={t('cards.form.todayHelp')}
        {...field('balance')}
      />
      {closingDates.length > 0 && (
        <MoneyText
          label={t('cards.form.balanceAtClosing', { date: dayLabel(values.closingDate) })}
          help={t('cards.form.balanceAtClosingHelp')}
          {...field('statementBalance')}
        />
      )}
      <MoneyText label={t('cards.form.chargesOptional')} {...field('statementCharges')} />
    </>
  );
}

/** The statement that everything else is counted from. */
export function Statement({ values, update, field, closingDates, card }: PartProps & { card?: CreditCard }) {
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  return (
    <>
      <View>
        <Text weight="semibold" heading={3}>
          {t('cards.form.statement')}
        </Text>
        <Text size="label" tone="dim">
          {t('cards.form.statementEditHelp')}
        </Text>
      </View>
      <ChoiceField
        label={t('cards.form.closingDate')}
        options={closingDates.map((day) => ({ value: day, label: dayLabel(day) }))}
        value={values.closingDate}
        onChange={(day) => update(withClosingDate(values, day, card))}
      />
      {/* Another statement has other amounts, so its fields start again. */}
      <Fragment key={values.closingDate}>
        <MoneyText label={t('cards.form.statementBalance')} {...field('statementBalance')} />
        <MoneyText label={t('cards.form.statementCharges')} {...field('statementCharges')} />
      </Fragment>
    </>
  );
}

/** What most people never need to enter. */
export function Details({ values, update, field, closingDates }: PartProps) {
  const { t } = useTranslation();
  const sanitizeDecimal = useDecimalInput();
  const feeLabels = { none: t('cards.form.feeNone'), rate: t('cards.form.feeRate'), fixed: t('cards.form.feeFixed') };
  const percent = { keyboardType: 'decimal-pad', maxLength: 7 } as const;
  return (
    <>
      <ChoiceField
        label={t('cards.form.network')}
        options={CARD_NETWORKS.map((network) => ({
          value: network,
          label: network === 'other' ? t('cards.form.otherNetwork') : NETWORK_NAMES[network],
        }))}
        value={values.network}
        onChange={(network) => update({ ...values, network })}
      />
      <Field label={t('cards.form.issuer')} maxLength={60} autoComplete="off" {...field('issuer')} />
      <Field label={t('cards.form.cardholderName')} maxLength={60} autoCapitalize="words" autoComplete="off" {...field('cardholderName')} />
      <Field label={t('cards.form.expiry')} placeholder="08/29" keyboardType="number-pad" autoComplete="off" {...field('expiry', expiryInput)} />
      <ChoiceField
        label={t('cards.form.color')}
        options={CARD_COLORS.map(({ key, value }) => ({ value, label: t(`cards.colors.${key}`) }))}
        value={values.color}
        onChange={(color) => update({ ...values, color })}
      />
      {closingDates.length > 0 && values.statementBalance !== '' && (
        <MoneyText key={values.closingDate} label={t('cards.form.overduePrincipal')} {...field('overduePrincipal')} />
      )}
      <Field
        label={t('cards.form.minimumPaymentPercent')}
        help={t('cards.form.minimumPaymentHelp')}
        placeholder="8.33"
        {...percent}
        {...field('minimumPaymentPercent', sanitizeDecimal)}
      />
      {(['lateFee', 'overLimitFee'] as const).map((fee) => {
        const type = values[`${fee}Type`];
        const label = t('cards.form.feeValue', { fee: t(`cards.form.${fee}`), type: feeLabels[type] });
        return (
          <Fragment key={fee}>
            <ChoiceField
              label={t(`cards.form.${fee}`)}
              options={FEE_TYPES.map((value) => ({ value, label: feeLabels[value] }))}
              value={type}
              onChange={(value) => update({ ...values, [`${fee}Type`]: value })}
            />
            {type === 'fixed' && <MoneyText label={label} {...field(`${fee}Value`)} />}
            {type === 'rate' && <Field label={label} {...percent} {...field(`${fee}Value`, sanitizeDecimal)} />}
          </Fragment>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  half: { flexGrow: 1, flexBasis: 120 },
});
