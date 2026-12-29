import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AmountField, Button, Card, Notice, Text } from '@/components/primitives';
import { checkWithSpace } from '@/components/primitives/Choice';
import { radius, space, TOUCH } from '@/constants/theme';
import { useCreditCards, usePaymentPreview } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { useCreateTransaction } from '@/hooks/use-transactions';
import { errorMessage, isTemporary } from '@/lib/api-error';
import { paymentOptions } from '@/lib/card-figures';
import { useTranslation } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { TransactionSource, type CreditCard, type PaymentPreview } from '@/types';

type Choice = 'full' | 'minimum' | 'other';

interface PaymentPlannerProps {
  card: CreditCard;
  /** False for members of a shared wallet: they can compare payments, not record one. */
  canRecord: boolean;
}

/** The choice as a block of the card's page. */
export function PaymentPlanner(props: PaymentPlannerProps) {
  const { t } = useTranslation();
  if (!paymentOptions(props.card.status).canPay) return null;
  return (
    <Card title={t('cards.choosePayment')}>
      <PaymentChoice {...props} />
    </Card>
  );
}

/** Choose how much to pay and see, before paying, what that money does. */
export function PaymentChoice({ card, canRecord }: PaymentPlannerProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const { currency } = useWalletSettings();
  const options = paymentOptions(card.status);
  const [picked, setPicked] = useState<Choice>('full');
  const [typed, setTyped] = useState<number | null>(null);
  const record = useCreateTransaction();
  const isRecording = useRef(false);
  // While the cards refresh, the amounts on screen may already be paid.
  const isRefreshing = useCreditCards().isFetching;

  // A payment can cover the picked option, or the whole statement, at any time.
  const firstChoice = options.full === null ? 'other' : 'full';
  const choice = picked !== 'other' && options[picked] === null ? firstChoice : picked;

  const settled = useDebouncedValue(typed);
  const amount = choice === 'other' ? typed : options[choice];
  const previewAmount = choice === 'other' ? settled : amount;
  const preview = usePaymentPreview(card.id, previewAmount);
  const isCurrent = !preview.isPlaceholderData && previewAmount === amount;

  const choose = (next: Choice) => {
    setPicked(next);
    record.reset();
  };

  const pay = () => {
    if (!amount || isRecording.current || isRefreshing) return;
    isRecording.current = true;
    record.mutate(
      {
        transactionDate: new Date().toISOString(),
        merchant: t('cards.paymentMerchant', { name: card.name }),
        amount,
        currency,
        transactionType: 'debit',
        category: 'transfer',
        source: TransactionSource.Manual,
        creditCardId: card.id,
        cardRole: 'payment',
      },
      {
        onSuccess: () => {
          setPicked('full');
          setTyped(null);
        },
        onSettled: () => {
          isRecording.current = false;
        },
      },
    );
  };

  return (
    <View style={styles.choice}>
      <View role="radiogroup" aria-label={t('cards.choosePayment')} style={styles.options}>
        {options.full !== null && (
          <>
            <Option label={t('cards.full')} value={money(options.full)} selected={choice === 'full'} onPress={() => choose('full')} />
            <Option
              label={t('cards.minimum')}
              value={options.minimum === null ? t('cards.covered') : money(options.minimum)}
              selected={choice === 'minimum'}
              disabled={options.minimum === null}
              onPress={() => choose('minimum')}
            />
          </>
        )}
        <Option label={t('cards.other')} selected={choice === 'other'} onPress={() => choose('other')} />
      </View>

      {choice === 'other' && (
        <AmountField
          label={t('cards.otherLabel')}
          initial={typed}
          onChange={(value) => {
            setTyped(value || null);
            record.reset();
          }}
        />
      )}

      {amount !== null && !record.isSuccess && (
        <View aria-live="polite" style={{ opacity: isCurrent || preview.isError ? 1 : 0.5 }}>
          {preview.isError ? (
            <Notice
              kind="bad"
              title={t('cards.previewError')}
              actions={<Button kind="secondary" icon="refresh" label={t('common.retry')} onPress={() => void preview.refetch()} />}
            >
              {errorMessage(preview.error, t)}
            </Notice>
          ) : preview.data ? (
            <Effect card={card} preview={preview.data} />
          ) : (
            <ActivityIndicator aria-label={t('common.loading')} style={styles.loading} />
          )}
        </View>
      )}

      {/* After recording, another payment takes a new choice, not a second tap. */}
      {canRecord && amount !== null && !record.isSuccess && (
        <Button
          label={t('cards.recordPayment', { amount: money(amount) })}
          onPress={pay}
          busy={record.isPending}
          disabled={isRefreshing && !record.isPending}
        />
      )}
      {record.isSuccess && (
        <Notice kind="good" live>
          {t('cards.recorded', { amount: money(Math.abs(record.variables.amount)) })}
        </Notice>
      )}
      {record.isError && (
        <Notice kind="bad" live>
          {isTemporary(record.error) ? t('transactions.unsureSaved') : errorMessage(record.error, t)}
        </Notice>
      )}
      <Text size="label" tone="dim">
        {canRecord ? `${t('cards.recordHelp')} ${t('cards.payingIsNotSpending')}` : t('cards.payingIsNotSpending')}
      </Text>
    </View>
  );
}

interface OptionProps {
  label: string;
  value?: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
}

function Option({ label, value, selected, disabled = false, onPress }: OptionProps) {
  const theme = useTheme();
  return (
    <Pressable
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      {...(!disabled && checkWithSpace(onPress))}
      style={[
        styles.option,
        { borderColor: selected ? theme.accent : theme.edge, backgroundColor: selected ? theme.accentTint : 'transparent' },
      ]}
    >
      <View style={[styles.radio, { borderColor: selected ? theme.accent : theme.dim }]}>
        {selected && <View style={[styles.dot, { backgroundColor: theme.accent }]} />}
      </View>
      <Text weight="medium" tone={disabled ? 'dim' : 'ink'} style={styles.optionLabel}>
        {label}
      </Text>
      {value && (
        <Text weight={disabled ? 'regular' : 'semibold'} tone={disabled ? 'dim' : 'ink'} figures>
          {value}
        </Text>
      )}
    </Pressable>
  );
}

/** What the payment covers, what it leaves, and what the next statement would charge. */
function Effect({ card, preview }: { card: CreditCard; preview: PaymentPreview }) {
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const { statement, expectedCharges } = card.status;
  const avoidsInterest = expectedCharges.interest > 0 && preview.expectedCharges.interest === 0;

  const parts = [
    t('cards.split', {
      amount: money(preview.amount),
      charges: money(preview.toInterestAndFees),
      principal: money(preview.toPrincipal),
    }),
    preview.excess > 0 && t('cards.excess', { amount: money(preview.excess) }),
    !preview.coversMinimum && t('cards.belowMinimum', { amount: money(statement.remainingMinimum) }),
    avoidsInterest && t('cards.avoidsInterest', { date: dayLabel(statement.dueDate) }),
    t('cards.nextCharges', { amount: money(preview.expectedCharges.total) }),
  ];
  return <Text>{parts.filter(Boolean).join(' ')}</Text>;
}

const styles = StyleSheet.create({
  choice: { gap: space.md },
  options: { gap: space.sm },
  option: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.md,
    minHeight: TOUCH,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderWidth: 1,
    borderRadius: radius.control,
  },
  radio: { width: 20, height: 20, borderRadius: radius.full, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: radius.full },
  optionLabel: { flexGrow: 1, flexShrink: 1 },
  loading: { alignSelf: 'flex-start' },
});
