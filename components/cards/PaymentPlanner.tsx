import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { FormField } from '@/components/cards/fields';
import { fmt } from '@/components/primitives';
import { useThemeColors } from '@/constants/theme';
import { useCreditCards, usePaymentPreview } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useDecimalInput } from '@/hooks/use-decimal-input';
import { useCreateTransaction } from '@/hooks/use-transactions';
import { paymentOptions } from '@/lib/card-figures';
import { useTranslation } from '@/lib/i18n';
import { TransactionSource, type CreditCard, type PaymentPreview } from '@/types';

type PaymentChoice = 'full' | 'minimum' | 'other';

interface PaymentPlannerProps {
  card: CreditCard;
  /** False for members of a shared wallet: they can compare payments, not record one. */
  canRecord: boolean;
  isDark: boolean;
}

/** Choose how much to pay and see, before paying, what that money does. */
export function PaymentPlanner({ card, canRecord, isDark }: PaymentPlannerProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const options = paymentOptions(card.status);
  const [picked, setPicked] = useState<PaymentChoice>('full');
  const [otherText, setOtherText] = useState('');
  const sanitizeDecimal = useDecimalInput();
  const record = useCreateTransaction();
  // While the cards refresh, the amounts on screen may already be paid.
  const isRefreshing = useCreditCards().isFetching;

  // A payment can cover the picked option, or the whole statement, at any time.
  const firstChoice = options.full === null ? 'other' : 'full';
  const choice = picked !== 'other' && options[picked] === null ? firstChoice : picked;

  const otherAmount = Number(otherText) || null;
  const settledOther = useDebouncedValue(otherAmount, 300);
  const amount = choice === 'other' ? otherAmount : options[choice];
  const previewAmount = choice === 'other' ? settledOther : amount;
  const preview = usePaymentPreview(card.id, previewAmount);
  const isCurrent = !preview.isPlaceholderData && previewAmount === amount;

  if (!options.canPay) return null;

  const choose = (next: PaymentChoice) => {
    setPicked(next);
    record.reset();
  };

  const handleRecord = () => {
    if (!amount || record.isPending || isRefreshing) return;
    record.mutate(
      {
        transactionDate: new Date().toISOString(),
        merchant: t('cards.paymentMerchant', { name: card.name }),
        amount: -amount,
        category: 'transfer',
        source: TransactionSource.Manual,
        isIncome: false,
        isFixedExpense: false,
        isRecurrent: false,
        creditCardId: card.id,
        cardRole: 'payment',
      },
      {
        onSuccess: () => {
          setPicked('full');
          setOtherText('');
        },
      },
    );
  };

  const rows: { key: PaymentChoice; label: string; value: string; disabled: boolean }[] = [
    ...(options.full === null
      ? []
      : ([
          { key: 'full', label: t('cards.full'), value: fmt(options.full), disabled: false },
          {
            key: 'minimum',
            label: t('cards.minimum'),
            value: options.minimum === null ? t('cards.covered') : fmt(options.minimum),
            disabled: options.minimum === null,
          },
        ] as const)),
    { key: 'other', label: t('cards.other'), value: '', disabled: false },
  ];

  return (
    <View style={styles.wrap}>
      <View role="radiogroup" aria-label={t('cards.choosePayment')} style={[styles.choices, { borderColor: c.hair }]}>
        {rows.map((row, index) => {
          const on = row.key === choice;
          return (
            <Pressable
              key={row.key}
              onPress={() => choose(row.key)}
              disabled={row.disabled}
              role="radio"
              aria-checked={on}
              aria-label={[row.label, row.value].filter(Boolean).join(', ')}
              style={[
                styles.choice,
                index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.hair },
                on && { backgroundColor: c.accentTint },
              ]}
            >
              <View style={[styles.radio, { borderColor: on ? c.accent : c.dim }]}>
                {on && <View style={[styles.radioDot, { backgroundColor: c.accent }]} />}
              </View>
              <Text style={[styles.choiceLabel, { color: row.disabled ? c.dim : c.ink }]}>{row.label}</Text>
              <Text style={[row.disabled ? styles.choiceNote : styles.choiceAmount, { color: row.disabled ? c.dim : c.ink }]}>
                {row.value}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {choice === 'other' && (
        <FormField
          label={t('cards.otherLabel')}
          placeholder="0.00"
          keyboardType="decimal-pad"
          maxLength={13}
          value={otherText}
          onChangeText={(text) => {
            setOtherText(sanitizeDecimal(text));
            record.reset();
          }}
          isDark={isDark}
        />
      )}

      {amount !== null && (
        <View aria-live="polite" style={{ opacity: isCurrent || preview.isError ? 1 : 0.5 }}>
          {preview.isError ? (
            <View style={styles.errorRow}>
              <Text style={[styles.sentence, { color: c.dim }]}>{t('cards.previewError')}</Text>
              <Pressable onPress={() => void preview.refetch()} role="button" hitSlop={8}>
                <Text style={[styles.link, { color: c.accent }]}>{t('common.retry')}</Text>
              </Pressable>
            </View>
          ) : preview.data ? (
            <PreviewSentence card={card} preview={preview.data} isDark={isDark} />
          ) : (
            <ActivityIndicator color={c.accent} style={styles.loading} />
          )}
        </View>
      )}

      {/* After recording, another payment takes a new choice, not a second tap. */}
      {canRecord && amount !== null && !record.isSuccess && (
        <View style={styles.record}>
          <Pressable
            onPress={handleRecord}
            disabled={record.isPending || isRefreshing}
            role="button"
            aria-label={t('cards.recordPayment', { amount: fmt(amount) })}
            style={({ pressed }) => [styles.recordBtn, { backgroundColor: c.accent, opacity: pressed ? 0.8 : 1 }]}
          >
            {record.isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.recordText}>{t('cards.recordPayment', { amount: fmt(amount) })}</Text>
            )}
          </Pressable>
          <Text style={[styles.note, { color: c.dim }]}>{t('cards.recordHelp')}</Text>
        </View>
      )}

      {record.isSuccess && (
        <Text role="status" style={[styles.sentence, { color: c.ink }]}>
          {t('cards.recorded', { amount: fmt(Math.abs(record.variables.amount)) })}
        </Text>
      )}
      {record.isError && (
        <Text role="alert" style={[styles.sentence, { color: c.ink }]}>{t('cards.actionError')}</Text>
      )}
    </View>
  );
}

/** What the payment covers, what it leaves, and what the next statement would charge. */
function PreviewSentence({ card, preview, isDark }: { card: CreditCard; preview: PaymentPreview; isDark: boolean }) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const { statement, expectedCharges } = card.status;
  const avoidsInterest = expectedCharges.interest > 0 && preview.expectedCharges.interest === 0;

  const parts = [
    t('cards.split', {
      amount: fmt(preview.amount),
      charges: fmt(preview.toInterestAndFees),
      principal: fmt(preview.toPrincipal),
    }),
    preview.excess > 0 && t('cards.excess', { amount: fmt(preview.excess) }),
    !preview.coversMinimum && t('cards.belowMinimum', { amount: fmt(statement.remainingMinimum) }),
    avoidsInterest && t('cards.avoidsInterest', { date: dayLabel(statement.dueDate) }),
    t('cards.nextCharges', { amount: fmt(preview.expectedCharges.total) }),
  ];
  return <Text style={[styles.sentence, { color: c.ink }]}>{parts.filter(Boolean).join(' ')}</Text>;
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  choices: { borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingHorizontal: 14, paddingVertical: 10 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 9, height: 9, borderRadius: 5 },
  choiceLabel: { flex: 1, fontSize: 15, fontFamily: 'InterMedium' },
  choiceAmount: { fontSize: 15, fontFamily: 'JetBrainsMonoMedium' },
  choiceNote: { fontSize: 13, fontFamily: 'Inter' },
  sentence: { fontSize: 14, fontFamily: 'Inter', lineHeight: 21, flexShrink: 1 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  link: { fontSize: 14, fontFamily: 'InterSemiBold' },
  loading: { alignSelf: 'flex-start', height: 21 },
  record: { gap: 8 },
  recordBtn: { minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  recordText: { color: '#FFF', fontSize: 15, fontFamily: 'InterSemiBold' },
  note: { fontSize: 12, fontFamily: 'Inter', lineHeight: 17 },
});
