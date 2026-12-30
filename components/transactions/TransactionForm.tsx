import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { MiniCard } from '@/components/cards/MiniCard';
import { CategoryBadge } from '@/components/CategoryBadge';
import { DayField } from '@/components/DayPicker';
import { AmountField, Button, Chip, ChipGroup, Field, Notice, Sheet, Text } from '@/components/primitives';
import { checkWithSpace, Segmented, SwitchRow } from '@/components/primitives/Choice';
import { CATEGORY_LIST } from '@/constants/categories';
import { pressStyle } from '@/components/primitives/press';
import { radius, space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useWalletSettings } from '@/hooks/use-me';
import { useToday } from '@/hooks/use-today';
import { useCreateTransaction, useUpdateTransaction } from '@/hooks/use-transactions';
import { ApiError, errorMessage, isTemporary } from '@/lib/api-error';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import {
  draftOf,
  emptyForm,
  FIELD_OF,
  formOf,
  formOfDraft,
  problemsOf,
  updateOf,
  type FormField,
  type TransactionForm as Form,
  type TransactionKind,
} from '@/lib/transaction-form';
import { useTheme } from '@/lib/theme';
import { useAppStore } from '@/store';
import type { Proposal, Transaction, TransactionDraft } from '@/types';
import { ConvertAmount } from './ConvertAmount';
import { CurrencyField } from './CurrencyField';

interface TransactionFormProps {
  visible: boolean;
  onClose: () => void;
  /** The one to change; without it a new one is added. */
  transaction?: Transaction;
  /** What a new one is, chosen before it opened. */
  kind?: 'expense' | 'income';
  /** What a new one starts with. */
  draft?: TransactionDraft;
  /** Where the draft came from, to mark it as saved there. */
  proposal?: { messageId: string; proposalId: string };
}

export function TransactionForm({ visible, onClose, transaction, kind = 'expense', draft, proposal }: TransactionFormProps) {
  const { t } = useTranslation();
  const categoryLabel = useCategoryLabel();
  const { currency, timezone } = useWalletSettings();
  const today = useToday();
  const clock = { today, timezone, now: () => new Date() };
  const cards = useCreditCards().data ?? [];
  const markProposal = useAppStore((s) => s.markProposal);
  const create = useCreateTransaction();
  const update = useUpdateTransaction();
  const isSaving = useRef(false);

  const start = () =>
    transaction ? formOf(transaction, currency, timezone) : draft ? formOfDraft(draft, clock) : emptyForm(currency, today, kind);
  const [before, setBefore] = useState(start);
  const [form, setForm] = useState<Form>(before);
  // Opening it again starts again.
  const [wasVisible, setWasVisible] = useState(visible);
  const [round, setRound] = useState(0);
  const [isTried, setTried] = useState(false);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      const next = start();
      setBefore(next);
      setForm(next);
      setTried(false);
      setRound(round + 1);
      create.reset();
      update.reset();
    }
  }

  // A save still on its way belongs to the sheet that was closed.
  useEffect(() => {
    if (visible) isSaving.current = false;
  }, [visible]);

  const set = (change: Partial<Form>) => setForm((current) => ({ ...current, ...change }));
  const setKind = (kind: TransactionKind) =>
    set({ kind, category: kind === 'income' ? 'income' : form.category === 'income' ? 'other' : form.category });

  const error = create.error ?? update.error;
  const refused = error instanceof ApiError ? error.fields : [];
  const problems = isTried ? problemsOf(form) : {};
  const problemOf = (field: FormField): string | null => {
    const problem = problems[field];
    if (problem) return t(`transactions.problems.${problem}`);
    const detail = refused.find((item) => FIELD_OF[item.field] === field)?.message;
    return detail ? t('errors.fieldRefused', { detail }) : null;
  };
  const isBesideField = refused.some((item) => item.field in FIELD_OF);

  const save = () => {
    setTried(true);
    if (isSaving.current || Object.keys(problemsOf(form)).length > 0) return;
    isSaving.current = true;
    const done = {
      onSuccess: onClose,
      onSettled: () => {
        isSaving.current = false;
      },
    };
    if (!transaction) {
      const mark = (status: Proposal['status']) => proposal && markProposal(proposal.messageId, proposal.proposalId, status);
      mark('saving');
      // Heard even after this sheet is closed or used again, so the card in the chat always knows.
      create.mutateAsync(draftOf(form, clock, draft?.source ?? 'manual'), done).then(
        () => mark('saved'),
        (failure: unknown) => mark(isTemporary(failure) ? 'unsure' : 'open'),
      );
      return;
    }
    const patch = updateOf(before, form, clock);
    if (Object.keys(patch).length > 0) update.mutate({ id: transaction.id, patch }, done);
    // Saving a doubtful transaction as it is confirms it.
    else if (transaction.needsReview) update.mutate({ id: transaction.id, patch: { needsReview: false } }, done);
    else {
      isSaving.current = false;
      onClose();
    }
  };

  const isChanged = (Object.keys(form) as (keyof Form)[]).some((field) => form[field] !== before[field]);

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      isUnsaved={isChanged && visible}
      title={t(transaction ? 'transactions.edit' : (draft ? form.kind : kind) === 'income' ? 'transactions.newIncome' : 'transactions.newExpense')}
      footer={
        <Button label={t('common.save')} onPress={save} busy={create.isPending || update.isPending} style={{ flex: 1 }} />
      }
    >
      {/* A new one was already asked about; what exists or was understood from words can be put right. */}
      {(transaction || draft) && (
        <Segmented
          label={t('filters.type')}
          value={form.kind}
          onChange={setKind}
          options={[
            { value: 'expense', label: t('transactions.kinds.expense') },
            { value: 'income', label: t('transactions.kinds.income') },
            ...(cards.length > 0 || form.kind === 'card_payment'
              ? [{ value: 'card_payment' as const, label: t('transactions.kinds.card_payment') }]
              : []),
          ]}
        />
      )}
      {form.kind === 'card_payment' && <Notice kind="neutral">{t('cards.payingIsNotSpending')}</Notice>}

      {error && !isBesideField && (
        <Notice kind="bad" live>
          {!transaction && isTemporary(error) ? t('transactions.unsureSaved') : errorMessage(error, t)}
        </Notice>
      )}

      <View key={round} style={{ gap: space.lg }}>
        <Amount form={form} set={set} error={problemOf('amount')} canConvert={!!transaction} />
        <CurrencyField value={form.currency} main={currency} onChange={(code) => set({ currency: code })} error={problemOf('currency')} />
      </View>

      <Field
        label={t('transactions.merchant')}
        value={form.merchant}
        onChangeText={(merchant) => set({ merchant })}
        error={problemOf('merchant')}
        maxLength={200}
        autoCapitalize="words"
      />
      <DayField shortcuts label={t('transactions.day')} value={form.day} onChange={(day) => set({ day })} error={problemOf('day')} />
      {form.kind !== 'card_payment' && (
        <CategoryChoice value={form.category} onChange={(category) => set({ category })} label={categoryLabel} />
      )}

      {cards.length > 0 && (
        <View>
          <Text size="label" weight="semibold" tone="dim">
            {t(form.kind === 'card_payment' ? 'transactions.cardPaid' : 'transactions.cardOptional')}
          </Text>
          <ChipGroup>
            {form.kind !== 'card_payment' && (
              <Chip label={t('transactions.noCard')} selected={form.cardId === null} onPress={() => set({ cardId: null })} />
            )}
            {cards.map((card) => (
              <Chip
                key={card.id}
                icon={<MiniCard card={card} small />}
                label={`${card.name} · ${card.lastFour}`}
                selected={form.cardId === card.id}
                onPress={() => set({ cardId: card.id })}
              />
            ))}
          </ChipGroup>
          {problemOf('card') && (
            <Text size="caption" tone="neg" role="alert">
              {problemOf('card')}
            </Text>
          )}
        </View>
      )}

      <Field
        label={t('transactions.noteOptional')}
        value={form.note}
        onChangeText={(note) => set({ note })}
        error={problemOf('note')}
        maxLength={1000}
        multiline
      />
      {form.kind === 'expense' && (
        <SwitchRow
          title={t('transactions.fixed')}
          detail={t('transactions.fixedHelp')}
          value={form.isFixedExpense}
          onChange={(isFixedExpense) => set({ isFixedExpense })}
        />
      )}
      <SwitchRow
        title={t('transactions.recurrent')}
        detail={t('transactions.recurrentHelp')}
        value={form.isRecurrent}
        onChange={(isRecurrent) => set({ isRecurrent })}
      />
    </Sheet>
  );
}

interface AmountProps {
  form: Form;
  set: (change: Partial<Form>) => void;
  error: string | null;
  canConvert: boolean;
}

function Amount({ form, set, error, canConvert }: AmountProps) {
  const { t } = useTranslation();
  // The field keeps what is typed; another amount from outside starts it again.
  const [field, setField] = useState({ version: 0, initial: form.amount });
  return (
    <View>
      <AmountField
        key={field.version}
        label={t('transactions.amount')}
        isMain
        initial={field.initial}
        currency={form.currency}
        onChange={(amount) => set({ amount })}
        error={error}
      />
      {canConvert && (
        <ConvertAmount
          amount={form.amount ?? null}
          onConvert={(amount) => {
            set({ amount });
            setField({ version: field.version + 1, initial: amount });
          }}
        />
      )}
    </View>
  );
}

interface CategoryChoiceProps {
  value: Form['category'];
  onChange: (value: Form['category']) => void;
  label: (category: string) => string;
}

/** Every category as a tile with its name, one of them chosen. */
function CategoryChoice({ value, onChange, label }: CategoryChoiceProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <View style={styles.categories}>
      <Text size="label" weight="semibold" tone="dim">
        {t('filters.category')}
      </Text>
      <View role="radiogroup" aria-label={t('filters.category')} style={styles.tiles}>
        {CATEGORY_LIST.map(({ key }) => {
          const isOn = key === value;
          return (
            <Pressable
              key={key}
              role="radio"
              aria-checked={isOn}
              onPress={() => onChange(key)}
              {...checkWithSpace(() => onChange(key))}
              style={(state) => [styles.tile, isOn && { backgroundColor: theme.sel, borderColor: theme.ink }, pressStyle(state, theme.sel)]}
            >
              <CategoryBadge category={key} />
              <Text size="caption" weight={isOn ? 'bold' : 'semibold'} style={styles.tileName}>
                {label(key)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  categories: { gap: space.sm },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -space.xs },
  // Four beside each other on a phone, fewer when the text is larger.
  tile: {
    flexGrow: 1,
    flexBasis: (Platform.OS === 'web' ? '5.25rem' : 84) as number,
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.xs,
    paddingVertical: space.sm,
    borderRadius: radius.control,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  tileName: { textAlign: 'center' },
});
