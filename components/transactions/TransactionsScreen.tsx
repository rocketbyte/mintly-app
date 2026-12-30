import { lazy, memo, Suspense, useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, View, type ListRenderItem } from 'react-native';
import { useRefreshControl } from '@/components/AppRefreshControl';
import {
  Button,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Loading,
  Notice,
  Old,
  PageHeader,
  Screen,
  Skeleton,
  SkeletonRows,
  Text,
} from '@/components/primitives';
import { Icon } from '@/components/icons';
import { pressStyle } from '@/components/primitives/press';
import { ADD_SPACE } from '@/components/navigation/AddButton';
import { space, TOUCH } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useInsights, usePeriod } from '@/hooks/use-insights';
import { useWalletSettings } from '@/hooks/use-me';
import { useToday } from '@/hooks/use-today';
import { useTransactions } from '@/hooks/use-transactions';
import { useWalletContext } from '@/hooks/use-wallets';
import { errorMessage } from '@/lib/api-error';
import { useTranslation } from '@/lib/i18n';
import { addDays, formatLongDay, type Day } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import { DEFAULT_TRANSACTION_FILTERS, isChanged, toTransactionQuery } from '@/lib/transaction-filters';
import { groupByDay, type ListItem } from '@/lib/transaction-groups';
import { useAppStore } from '@/store';
import type { Transaction } from '@/types';
import { SORT_NAMES } from './filter-text';
import { FilterChips, type Anchor } from './FilterChips';
import type { Question } from './FilterSheet';
import { Totals } from './Totals';
import { TransactionRow } from './TransactionRow';
import { TableHeadings, TableRow } from './TransactionTable';

const FilterSheet = lazy(() => import('./FilterSheet'));

/** Every transaction, found by what the user knows about it. */
export function TransactionsScreen() {
  const { t } = useTranslation();
  const today = useToday();
  const { timezone } = useWalletSettings();
  const { isReadOnly } = useWalletContext();
  const filters = useAppStore((s) => s.transactionFilters);
  const setFilters = useAppStore((s) => s.setTransactionFilters);
  const setAdding = useAppStore((s) => s.setAdding);
  const refreshControl = useRefreshControl();
  const isWide = useBreakpoint().isDesktop && Platform.OS === 'web';
  const [asked, setAsked] = useState<{ question: Question; anchor?: Anchor } | null>(null);
  const [isAsking, setAsking] = useState(false);
  const ask = useCallback((question: Question, anchor?: Anchor) => {
    setAsked({ question, anchor });
    setAsking(true);
  }, []);
  const all = useRef<View>(null);
  const order = useRef<View>(null);

  const search = useDebouncedValue(filters.search);
  const query = useTransactions(useMemo(() => toTransactionQuery({ ...filters, search }, today), [filters, search, today]));
  const { transactions, totals, total, fetchNextPage, hasNextPage, isFetchingNextPage, isPlaceholderData } = query;

  const isTable = isWide && transactions.length > 0;
  const isByDay = !isTable && (filters.sort === '-date' || filters.sort === 'date');
  const items = useMemo<ListItem[]>(
    () =>
      isByDay
        ? groupByDay(transactions, timezone)
        : transactions.map((transaction, index) => ({ type: 'transaction', transaction, isFirst: index === 0 })),
    [transactions, timezone, isByDay],
  );
  const paidWith = usePaidWith();
  const renderItem = useCallback<ListRenderItem<ListItem>>(
    ({ item }) => {
      if (item.type === 'day') return <DayHeading day={item.day} />;
      const row = { transaction: item.transaction, paidWith: paidWith(item.transaction), divided: !item.isFirst };
      return isTable ? (
        <TableRow {...row} />
      ) : (
        <TransactionRow {...row} flat showDay={!isByDay} />
      );
    },
    [isTable, isByDay, paidWith],
  );

  const clear = useCallback(() => setFilters({ ...DEFAULT_TRANSACTION_FILTERS, search: filters.search }), [setFilters, filters.search]);
  // The notice of what waits for a look is above the list, and would push it down if it came after.
  const summary = useInsights(usePeriod('thisMonth'));
  const isLoading = query.isPending || (isPlaceholderData && transactions.length === 0) || (summary.isPending && summary.failureCount === 0);
  const more = isFetchingNextPage && (
    <View style={styles.message}>
      <Loading>
        <SkeletonRows />
      </Loading>
    </View>
  );
  const searchField = (
    <View style={isWide ? styles.wideSearch : styles.search}>
      <Field
        hideLabel
        icon="search"
        label={t('transactions.search')}
        placeholder={t('transactions.search')}
        value={filters.search}
        onChangeText={(text) => setFilters({ search: text })}
        returnKeyType="search"
        autoCorrect={false}
        end={
          filters.search !== '' && (
            <IconButton icon="close" tone="dim" label={t('transactions.clearSearch')} onPress={() => setFilters({ search: '' })} />
          )
        }
      />
    </View>
  );
  const chips = <FilterChips filters={filters} asked={asked?.question ?? null} isOpen={isAsking} onChange={setFilters} onOpen={ask} onClear={clear} />;
  const head = (
    <View style={styles.head}>
      <ReviewNotice />
      {query.isError && transactions.length > 0 && <LoadFailed error={query.error} onRetry={() => void query.refetch()} />}
      {transactions.length > 0 && (
        <View style={styles.result}>
          <Totals totals={totals} total={total} />
          <Pressable
            ref={order}
            role="button"
            aria-label={t('filters.choice', { filter: t('filters.sort'), choice: t(SORT_NAMES[filters.sort]) })}
            aria-expanded={isAsking && asked?.question === 'sort'}
            onPress={() => ask('sort', order)}
            style={(state) => [styles.order, pressStyle(state)]}
          >
            <Text size="label" weight="bold">
              {t(SORT_NAMES[filters.sort])}
            </Text>
            <Icon name="sort" size={16} tone="dim" />
          </Pressable>
        </View>
      )}
    </View>
  );
  const list = (
    <FlatList
      data={items}
      renderItem={renderItem}
      keyExtractor={keyOf}
      refreshControl={refreshControl}
      contentContainerStyle={styles.list}
      initialNumToRender={14}
      maxToRenderPerBatch={12}
      windowSize={3}
      onEndReachedThreshold={1}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage && !isPlaceholderData) void fetchNextPage();
      }}
      ListHeaderComponent={isTable ? null : head}
      ListEmptyComponent={
        <View style={styles.message}>
          {isChanged(filters) || filters.search !== '' ? (
            <EmptyState
              title={t('transactions.noneMatch')}
              actions={<Button kind="secondary" label={t('filters.clearAll')} onPress={() => setFilters(DEFAULT_TRANSACTION_FILTERS)} />}
            >
              {t('transactions.noneMatchBody')}
            </EmptyState>
          ) : (
            <EmptyState
              title={t('transactions.none')}
              actions={
                <>
                  {!isReadOnly && <Button icon="plus" label={t('add.open')} onPress={() => setAdding(true)} />}
                  <Button kind="secondary" label={t('transactions.seeEarlier')} onPress={() => setFilters({ period: 'all' })} />
                </>
              }
            >
              {t('transactions.noneBody')}
            </EmptyState>
          )}
        </View>
      }
      ListFooterComponent={isTable || !more ? null : more}
    />
  );

  return (
    <Screen fixed adds wide={isWide} header={<PageHeader title={t('nav.activity')} adds />}>
      <View style={styles.tools}>
        {isWide ? (
          <View style={styles.bar}>
            {searchField}
            {chips}
            <View ref={all}>
              <Button kind="quiet" icon="filter" label={t('filters.all')} onPress={() => ask('all', all)} style={styles.all} />
            </View>
          </View>
        ) : (
          <>
            <View style={styles.bar}>
              {searchField}
              <IconButton icon="filter" fill="card" label={t('filters.all')} onPress={() => ask('all')} />
            </View>
            {chips}
          </>
        )}
      </View>

      {isLoading && !query.isError ? (
        <ListSkeleton />
      ) : query.isError && transactions.length === 0 ? (
        <View style={styles.message}>
          <ErrorState title={t('transactions.loadError')} error={query.error} onRetry={() => void query.refetch()} />
        </View>
      ) : isTable ? (
        <>
          {head}
          <Old isOld={isPlaceholderData} fills>
            <View role="table" aria-label={t('nav.activity')} style={styles.table}>
              <TableHeadings sort={filters.sort} onSort={(sort) => setFilters({ sort })} />
              {list}
            </View>
          </Old>
          {more}
        </>
      ) : (
        <Old isOld={isPlaceholderData} fills>
          {list}
        </Old>
      )}

      {asked && (
        <Suspense fallback={null}>
          <FilterSheet
            question={isAsking ? asked.question : null}
            anchor={asked.anchor}
            filters={filters}
            onChange={setFilters}
            onClose={() => setAsking(false)}
          />
        </Suspense>
      )}
    </Screen>
  );
}

/** How a transaction was paid: the name of the card, or of the account the bank's email gave. */
function usePaidWith(): (transaction: Transaction) => string | undefined {
  const { t } = useTranslation();
  const cards = useCreditCards().data;
  return useCallback(
    ({ creditCardId, account, isIncome }) => {
      if (creditCardId) return cards?.find(({ id }) => id === creditCardId)?.name ?? t('transactions.card');
      return account || (isIncome ? undefined : t('transactions.otherWay'));
    },
    [cards, t],
  );
}

const keyOf = (item: ListItem) => (item.type === 'day' ? item.day : item.transaction.id);

const DayHeading = memo(function DayHeading({ day }: { day: Day }) {
  const theme = useTheme();
  const { t, language } = useTranslation();
  const today = useToday();
  const name = day === today ? t('common.today') : day === addDays(today, -1) ? t('common.yesterday') : null;
  const date = formatLongDay(day, language, today);
  return (
    <View style={[styles.day, { backgroundColor: theme.bg }]}>
      <Text size="label" weight="bold" tone="dim" heading={2}>
        {name ? `${name} · ${date}` : date}
      </Text>
    </View>
  );
});

/** Transactions read from an email with doubt wait here until someone looks at them. */
function ReviewNotice() {
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const isShown = useAppStore((s) => s.transactionFilters.needsReview);
  const setFilters = useAppStore((s) => s.setTransactionFilters);
  const count = useInsights(usePeriod('thisMonth')).data?.needsReview ?? 0;
  if (count === 0 || isShown || isReadOnly) return null;
  return (
    <Notice
      kind="warning"
      title={t(count === 1 ? 'transactions.reviewOne' : 'transactions.reviewCount', { count })}
      actions={
        <Button
          kind="quiet"
          label={t('transactions.review')}
          onPress={() => setFilters({ ...DEFAULT_TRANSACTION_FILTERS, period: 'all', needsReview: true })}
        />
      }
    />
  );
}

function LoadFailed({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <Notice
      kind="bad"
      live
      title={t('transactions.loadError')}
      actions={<Button kind="secondary" icon="refresh" label={t('common.retry')} onPress={onRetry} />}
    >
      {errorMessage(error, t)}
    </Notice>
  );
}

function ListSkeleton() {
  return (
    <View style={styles.skeleton}>
      <Loading>
        <Skeleton width="40%" text="label" />
        <SkeletonRows count={8} />
      </Loading>
    </View>
  );
}

const styles = StyleSheet.create({
  tools: { gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.sm },
  bar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.sm },
  search: { flex: 1 },
  wideSearch: { flexGrow: 1, flexBasis: 220, maxWidth: 360 },
  all: { marginHorizontal: 0 },
  result: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: space.md },
  order: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: TOUCH },
  table: { flexShrink: 1, minHeight: 0 },
  list: { paddingBottom: ADD_SPACE },
  message: { paddingHorizontal: space.lg },
  head: { gap: space.md, paddingHorizontal: space.lg },
  day: { paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.xs },
  // Where the totals and the first rows come.
  skeleton: { paddingHorizontal: space.lg, paddingTop: space.md },
});
