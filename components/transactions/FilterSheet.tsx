import { useEffect, useMemo, useRef, useState, } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Tile } from '@/components/CategoryBadge';
import { MiniCard } from '@/components/cards/MiniCard';
import { DayField } from '@/components/DayPicker';
import { Icon } from '@/components/icons';
import { AmountField, Button, IconButton, ListRow, Loading, Sheet, Skeleton } from '@/components/primitives';
import { ChoiceRow } from '@/components/primitives/Choice';
import { CATEGORY_LIST, categoryColor } from '@/constants/categories';
import { CARD_PADDING, space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useInsights } from '@/hooks/use-insights';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { useTransactionCount } from '@/hooks/use-transaction-count';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { buildPeriod, DEFAULT_PERIOD_KEY, isPeriodKey, PERIOD_KEYS } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import {
  DEFAULT_TRANSACTION_FILTERS,
  isChanged,
  isInUse,
  MAIN_FILTERS,
  OTHER_FILTERS,
  PAID_WITH,
  toTransactionQuery,
  TRANSACTION_SORTS,
  TRANSACTION_TYPES,
  type FilterName,
  type TransactionFilters,
} from '@/lib/transaction-filters';
import { CurrencyChoice, useCurrencies } from './CurrencyChoice';
import { FILTER_ICONS, FILTER_NAMES, SORT_NAMES, useFilterText } from './filter-text';
import type { Anchor } from './FilterChips';

/** A filter on its own, the order, or every filter with its choice. */
export type Question = FilterName | 'sort' | 'all';
type OneQuestion = Exclude<Question, 'all'>;

interface FilterSheetProps {
  /** What is asked; null closes it. */
  question: Question | null;
  anchor?: Anchor;
  filters: TransactionFilters;
  onChange: (change: Partial<TransactionFilters>) => void;
  onClose: () => void;
}

interface AnswerProps {
  draft: TransactionFilters;
  /** Applies a single choice. */
  onChoose: (change: Partial<TransactionFilters>) => void;
  /** Marks something that waits for the button. */
  onMark: (change: Partial<TransactionFilters>) => void;
}

/**
 * One question about the list at a time. A single choice applies at once;
 * several, or typed ones, wait for the button, which says how many
 * transactions they leave.
 */
export default function FilterSheet({ question, anchor, filters, onChange, onClose }: FilterSheetProps) {
  const { t } = useTranslation();
  const today = useToday();
  // While it leaves the screen it still shows what was asked.
  const [asked, setAsked] = useState<Question>('all');
  const [inner, setInner] = useState<OneQuestion | null>(null);
  const [draft, setDraft] = useState(filters);
  const [areAmountsRight, setAmountsRight] = useState(true);
  const [wasOpen, setWasOpen] = useState(false);
  const ask = (next: OneQuestion | null, start = filters) => {
    setInner(next);
    setDraft(start);
    setAmountsRight(true);
  };
  if ((question !== null) !== wasOpen) {
    setWasOpen(question !== null);
    if (question) {
      setAsked(question);
      ask(null);
    }
  }

  // The row that was pressed is gone, so the focus goes to what took its place.
  const body = useRef<View>(null);
  const [lastInner, setLastInner] = useState(inner);
  useEffect(() => {
    if (inner === lastInner) return;
    setLastInner(inner);
    if (Platform.OS === 'web' && question !== null) body.current?.focus();
  }, [inner, lastInner, question]);

  const shown = inner ?? asked;
  const waits = shown === 'all' || shown === 'categories' || shown === 'amount' || (shown === 'period' && draft.period === 'custom');
  const isRight = areAmountsRight && !areDaysWrong(draft);
  const count = useTransactionCount(
    useMemo(() => toTransactionQuery(draft, today), [draft, today]),
    question !== null && waits && isRight,
  );

  const answer: AnswerProps = {
    draft,
    onMark: (change) => setDraft((current) => ({ ...current, ...change })),
    onChoose: (change) => {
      onChange(change);
      if (inner) ask(null, { ...filters, ...change });
      else onClose();
    },
  };
  const confirm = () => {
    const isOpenEnded = draft.period === 'custom' && !draft.from && !draft.to;
    onChange({ ...draft, ...(isOpenEnded && { period: 'all' }) });
    onClose();
  };
  const clearAll = () => {
    const start = { ...DEFAULT_TRANSACTION_FILTERS, search: filters.search };
    onChange(start);
    setDraft(start);
  };
  const clear =
    shown === 'all' && isChanged(filters)
      ? clearAll
      : shown === 'categories' && draft.categories.length > 0
        ? () => answer.onMark({ categories: [] })
        : null;
  const title = t(shown === 'all' ? 'filters.all' : shown === 'sort' ? 'filters.sort' : FILTER_NAMES[shown]);

  return (
    <Sheet
      visible={question !== null}
      onClose={onClose}
      anchor={anchor}
      title={title}
      start={inner && <IconButton icon="back" label={t('filters.backToAll')} onPress={() => ask(null)} />}
      footer={
        waits && (
          <>
            {clear && <Button kind="secondary" label={t('filters.clear')} onPress={clear} style={styles.clear} />}
            <Button
              label={
                count === undefined
                  ? t('filters.show')
                  : count === 0
                    ? t('filters.showNone')
                    : t(count === 1 ? 'filters.showOne' : 'filters.showCount', { count })
              }
              onPress={shown === 'all' ? onClose : confirm}
              disabled={!isRight}
              style={styles.show}
            />
          </>
        )
      }
    >
      <View
        key={shown}
        ref={body}
        tabIndex={-1}
        role={isOfRadios(shown) ? 'radiogroup' : 'group'}
        aria-label={title}
        style={styles.body}
      >
        {shown === 'all' ? (
          <AllFilters filters={filters} onAsk={ask} />
        ) : shown === 'period' ? (
          <PeriodAnswers {...answer} />
        ) : shown === 'categories' ? (
          <CategoryAnswers {...answer} />
        ) : shown === 'amount' ? (
          <AmountAnswers {...answer} onRight={setAmountsRight} />
        ) : shown === 'card' ? (
          <CardAnswers {...answer} />
        ) : shown === 'currency' ? (
          <CurrencyChoice value={draft.currency} onChange={(currency) => answer.onChoose({ currency })} />
        ) : shown === 'type' ? (
          [null, ...TRANSACTION_TYPES].map((type) => (
            <ChoiceRow key={type} title={t(`filters.types.${type ?? 'all'}`)} checked={draft.type === type} onPress={() => answer.onChoose({ type })} />
          ))
        ) : shown === 'sort' ? (
          TRANSACTION_SORTS.map((sort) => (
            <ChoiceRow key={sort} title={t(SORT_NAMES[sort])} checked={draft.sort === sort} onPress={() => answer.onChoose({ sort })} />
          ))
        ) : (
          [false, true].map((isOnly) => (
            <ChoiceRow
              key={String(isOnly)}
              title={t(isOnly ? ONLY[shown] : 'filters.any')}
              checked={draft[shown] === isOnly}
              onPress={() => answer.onChoose({ [shown]: isOnly })}
            />
          ))
        )}
      </View>
    </Sheet>
  );
}

const ONLY = {
  isFixedExpense: 'filters.onlyFixed',
  isRecurrent: 'filters.onlyRecurrent',
  needsReview: 'filters.onlyReview',
} as const;

const isOfRadios = (question: Question) => question !== 'all' && question !== 'categories' && question !== 'amount';

const areDaysWrong = ({ period, from, to }: TransactionFilters) => period === 'custom' && !!from && !!to && from > to;

/** Every filter with its choice; one more way to the same questions. */
function AllFilters({ filters, onAsk }: { filters: TransactionFilters; onAsk: (question: OneQuestion) => void }) {
  const { t } = useTranslation();
  const describe = useFilterText(filters);
  const hasCurrencies = useCurrencies(filters.currency, true).length > 0;
  const names = [...MAIN_FILTERS, ...OTHER_FILTERS].filter((name) => name !== 'currency' || hasCurrencies);
  const choiceOf = (name: FilterName) => {
    const choice = describe(name);
    return choice && name in ONLY ? t('filters.only') : (choice ?? t('filters.any'));
  };
  return (
    <View style={styles.rows}>
      {names.map((name, index) => (
        <ListRow
          key={name}
          title={t(FILTER_NAMES[name])}
          start={<Icon name={FILTER_ICONS[name]} tone="dim" />}
          value={choiceOf(name)}
          isChosen={isInUse(filters, name)}
          divided={index > 0}
          onPress={() => onAsk(name)}
        />
      ))}
      <ListRow
        title={t('filters.sort')}
        start={<Icon name="sort" tone="dim" />}
        value={t(SORT_NAMES[filters.sort])}
        isChosen={filters.sort !== DEFAULT_TRANSACTION_FILTERS.sort}
        divided
        onPress={() => onAsk('sort')}
      />
    </View>
  );
}

function PeriodAnswers({ draft, onChoose, onMark }: AnswerProps) {
  const { t } = useTranslation();
  return (
    <>
      {([...PERIOD_KEYS, 'all'] as const).map((period) => (
        <ChoiceRow key={period} title={t(`periods.${period}`)} checked={draft.period === period} onPress={() => onChoose({ period })} />
      ))}
      <ChoiceRow title={t('periods.custom')} checked={draft.period === 'custom'} onPress={() => onMark({ period: 'custom' })} />
      {draft.period === 'custom' && (
        <View style={styles.fields}>
          <DayField label={t('filters.fromDay')} value={draft.from} onChange={(from) => onMark({ from })} />
          <DayField
            label={t('filters.toDay')}
            value={draft.to}
            onChange={(to) => onMark({ to })}
            error={areDaysWrong(draft) ? t('filters.daysWrong') : null}
          />
        </View>
      )}
    </>
  );
}

/** What was spent on each in the chosen period, the largest first; only names where there is no such figure. */
function CategoryAnswers({ draft, onMark }: AnswerProps) {
  const theme = useTheme();
  const today = useToday();
  const money = useMoney();
  const categoryLabel = useCategoryLabel();
  const { period } = draft;
  const hasAmounts = isPeriodKey(period) && (draft.type === null || draft.type === 'expense');
  const { data, isLoading, failureCount } = useInsights(buildPeriod(isPeriodKey(period) ? period : DEFAULT_PERIOD_KEY, today), hasAmounts);
  if (isLoading && failureCount === 0) {
    return (
      <Loading>
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <Skeleton key={row} height={48} />
        ))}
      </Loading>
    );
  }
  const spentOn = new Map(hasAmounts ? data?.categories.map(({ category, spent }) => [category, spent]) : []);
  const rows = CATEGORY_LIST.map((category) => ({ ...category, spent: spentOn.get(category.key) ?? 0 })).sort((a, b) => b.spent - a.spent);
  return rows.map(({ key, icon, spent }) => {
    const isMarked = draft.categories.includes(key);
    return (
      <ChoiceRow
        key={key}
        several
        title={categoryLabel(key)}
        start={<Tile icon={icon} color={categoryColor(key, theme)} size={34} />}
        end={spent > 0 ? money(spent) : undefined}
        checked={isMarked}
        onPress={() => onMark({ categories: isMarked ? draft.categories.filter((marked) => marked !== key) : [...draft.categories, key] })}
      />
    );
  });
}

function CardAnswers({ draft, onChoose }: AnswerProps) {
  const { t } = useTranslation();
  const { data: cards = [], isLoading } = useCreditCards();
  return (
    <>
      {[null, ...PAID_WITH].map((way) => (
        <ChoiceRow
          key={way}
          title={t(way ? `filters.paidWithWays.${way}` : 'filters.anything')}
          checked={draft.creditCardId === null && draft.paidWith === way}
          onPress={() => onChoose({ creditCardId: null, paidWith: way })}
        />
      ))}
      {isLoading && (
        <Loading>
          <Skeleton height={48} />
        </Loading>
      )}
      {cards.map(({ id, name, lastFour, color }) => (
        <ChoiceRow key={id} start={<MiniCard card={{ color }} />} title={name} detail={`•••• ${lastFour}`} checked={draft.creditCardId === id} onPress={() => onChoose({ creditCardId: id, paidWith: null })} />
      ))}
    </>
  );
}

function AmountAnswers({ draft, onMark, onRight }: AnswerProps & { onRight: (isRight: boolean) => void }) {
  const { t } = useTranslation();
  const settings = useWalletSettings();
  const currency = draft.currency ?? settings.currency;
  // Undefined while the text is not an amount.
  const [limits, setLimits] = useState<{ min?: number | null; max?: number | null }>({ min: draft.minAmount, max: draft.maxAmount });
  const isOrderWrong = ({ min, max }: typeof limits) => typeof min === 'number' && typeof max === 'number' && min > max;
  const change = (part: typeof limits) => {
    const next = { ...limits, ...part };
    setLimits(next);
    const { min, max } = next;
    const isRight = min !== undefined && max !== undefined && !isOrderWrong(next);
    onRight(isRight);
    if (isRight) onMark({ minAmount: min, maxAmount: max });
  };
  return (
    <View style={styles.fields}>
      <AmountField label={t('filters.minAmount')} initial={draft.minAmount} currency={currency} onChange={(min) => change({ min })} />
      <AmountField
        label={t('filters.maxAmount')}
        initial={draft.maxAmount}
        currency={currency}
        onChange={(max) => change({ max })}
        error={isOrderWrong(limits) ? t('filters.amountsWrong') : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // The focus only passes through it, on the way to its first choice.
  body: { gap: 2, outlineStyle: 'none' } as object,
  rows: { marginHorizontal: -CARD_PADDING },
  fields: { gap: space.md, paddingTop: space.sm },
  clear: { minHeight: 48 },
  show: { flexGrow: 1 },
});
