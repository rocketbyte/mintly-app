import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { DayField } from '@/components/DayPicker';
import { AmountField, Button, Chip, ChipGroup, Segmented, Sheet, SwitchRow, Text } from '@/components/primitives';
import { CATEGORY_LIST } from '@/constants/categories';
import { space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useWalletSettings } from '@/hooks/use-me';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { PERIOD_KEYS } from '@/lib/period';
import {
  DEFAULT_TRANSACTION_FILTERS,
  TRANSACTION_SORTS,
  TRANSACTION_TYPES,
  type TransactionFilters,
} from '@/lib/transaction-filters';
import { CurrencyChoice } from './CurrencyChoice';

interface FilterSheetProps {
  visible: boolean;
  onClose: () => void;
  filters: TransactionFilters;
  onApply: (filters: TransactionFilters) => void;
}

/** Every way to narrow and order the list. Nothing changes until it is applied. */
export function FilterSheet({ visible, onClose, filters, onApply }: FilterSheetProps) {
  const { t } = useTranslation();
  const categoryLabel = useCategoryLabel();
  const { currency } = useWalletSettings();
  const cards = useCreditCards(visible).data ?? [];
  const [draft, setDraft] = useState(filters);
  const [amounts, setAmounts] = useState<{ min: number | null | undefined; max: number | null | undefined }>({ min: null, max: null });
  // Starts from what is active each time it opens, and again after clearing.
  const [round, setRound] = useState(0);
  const [wasVisible, setWasVisible] = useState(visible);
  const restart = (next: TransactionFilters) => {
    setDraft(next);
    setAmounts({ min: next.minAmount, max: next.maxAmount });
    setRound(round + 1);
  };
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) restart(filters);
  }

  const set = (change: Partial<TransactionFilters>) => setDraft((current) => ({ ...current, ...change }));
  const toggle = (category: string) =>
    set({
      categories: draft.categories.includes(category)
        ? draft.categories.filter((key) => key !== category)
        : [...draft.categories, category],
    });

  const { min, max } = amounts;
  const isRangeWrong = typeof min === 'number' && typeof max === 'number' && min > max;
  const areDaysWrong = draft.period === 'custom' && !!draft.from && !!draft.to && draft.from > draft.to;
  const canApply = min !== undefined && max !== undefined && !isRangeWrong && !areDaysWrong;
  const apply = () => {
    if (!canApply) return;
    const isOpenEnded = draft.period === 'custom' && !draft.from && !draft.to;
    onApply({ ...draft, minAmount: min, maxAmount: max, ...(isOpenEnded && { period: 'all' }) });
    onClose();
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={t('filters.title')}
      footer={
        <>
          <Button
            kind="secondary"
            label={t('filters.clear')}
            onPress={() => restart({ ...DEFAULT_TRANSACTION_FILTERS, search: filters.search })}
            style={styles.action}
          />
          <Button label={t('filters.apply')} onPress={apply} disabled={!canApply} style={styles.action} />
        </>
      }
    >
      <Group title={t('filters.sort')}>
        {TRANSACTION_SORTS.map((sort) => (
          <Chip key={sort} label={t(`filters.sorts.${SORT_NAMES[sort]}`)} selected={draft.sort === sort} onPress={() => set({ sort })} />
        ))}
      </Group>

      <Group title={t('filters.period')}>
        {([...PERIOD_KEYS, 'all', 'custom'] as const).map((period) => (
          <Chip key={period} label={t(`periods.${period}`)} selected={draft.period === period} onPress={() => set({ period })} />
        ))}
      </Group>
      {draft.period === 'custom' && (
        <View style={styles.pair}>
          <DayField label={t('filters.fromDay')} value={draft.from} onChange={(from) => set({ from })} />
          <DayField
            label={t('filters.toDay')}
            value={draft.to}
            onChange={(to) => set({ to })}
            error={areDaysWrong ? t('filters.daysWrong') : null}
          />
        </View>
      )}

      <Segmented
        label={t('filters.type')}
        value={draft.type ?? 'any'}
        onChange={(type) => set({ type: type === 'any' ? null : type })}
        options={[
          { value: 'any' as const, label: t('filters.any') },
          ...TRANSACTION_TYPES.map((type) => ({ value: type, label: t(`transactions.kinds.${type}`) })),
        ]}
      />

      <Group title={t('filters.categories')}>
        {CATEGORY_LIST.map(({ key }) => (
          <Chip key={key} label={categoryLabel(key)} selected={draft.categories.includes(key)} onPress={() => toggle(key)} />
        ))}
      </Group>

      <View key={round} style={styles.pair}>
        <AmountField
          label={t('filters.minAmount')}
          initial={draft.minAmount}
          currency={draft.currency ?? currency}
          onChange={(value) => setAmounts((current) => ({ ...current, min: value }))}
        />
        <AmountField
          label={t('filters.maxAmount')}
          initial={draft.maxAmount}
          currency={draft.currency ?? currency}
          onChange={(value) => setAmounts((current) => ({ ...current, max: value }))}
          error={isRangeWrong ? t('filters.amountsWrong') : null}
        />
      </View>

      <CurrencyChoice value={draft.currency} onChange={(code) => set({ currency: code })} />

      {cards.length > 0 && (
        <Group title={t('transactions.card')}>
          <Chip label={t('filters.any')} selected={draft.creditCardId === null} onPress={() => set({ creditCardId: null })} />
          {cards.map((card) => (
            <Chip
              key={card.id}
              label={`${card.name} · ${card.lastFour}`}
              selected={draft.creditCardId === card.id}
              onPress={() => set({ creditCardId: card.id })}
            />
          ))}
        </Group>
      )}

      <View>
        <SwitchRow title={t('filters.onlyReview')} value={draft.needsReview} onChange={(needsReview) => set({ needsReview })} />
        <SwitchRow title={t('filters.onlyFixed')} value={draft.isFixedExpense} onChange={(isFixedExpense) => set({ isFixedExpense })} />
        <SwitchRow title={t('filters.onlyRecurrent')} value={draft.isRecurrent} onChange={(isRecurrent) => set({ isRecurrent })} />
      </View>
    </Sheet>
  );
}

const SORT_NAMES = { '-date': 'newest', date: 'oldest', '-amount': 'largest', amount: 'smallest' } as const;

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View>
      <Text size="label" weight="medium" tone="dim">
        {title}
      </Text>
      <ChipGroup>{children}</ChipGroup>
    </View>
  );
}

const styles = StyleSheet.create({
  action: { flexGrow: 1 },
  pair: { gap: space.md },
});
