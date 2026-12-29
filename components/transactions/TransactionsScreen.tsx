import { memo, useCallback, useMemo, useState, type ReactNode } from 'react';
import { ActivityIndicator, FlatList, Platform, StyleSheet, View, type ListRenderItem } from 'react-native';
import { useRefreshControl } from '@/components/AppRefreshControl';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Loading,
  Notice,
  PageHeader,
  Screen,
  Skeleton,
  Text,
} from '@/components/primitives';
import { ADD_SPACE } from '@/components/navigation/AddButton';
import { radius, space } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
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
import { activeChips, DEFAULT_TRANSACTION_FILTERS, toTransactionQuery } from '@/lib/transaction-filters';
import { groupByDay, type ListItem } from '@/lib/transaction-groups';
import { useAppStore } from '@/store';
import { FilterChips } from './FilterChips';
import { FilterSheet } from './FilterSheet';
import { Totals } from './Totals';
import { TransactionRow } from './TransactionRow';

/** Every transaction, found by what the user knows about it. */
export function TransactionsScreen() {
  const { t } = useTranslation();
  const today = useToday();
  const { timezone } = useWalletSettings();
  const { isReadOnly } = useWalletContext();
  const filters = useAppStore((s) => s.transactionFilters);
  const setFilters = useAppStore((s) => s.setTransactionFilters);
  const openSheet = useAppStore((s) => s.openTransactionSheet);
  const refreshControl = useRefreshControl();
  const { isDesktop } = useBreakpoint();
  const [isFiltering, setFiltering] = useState(false);

  const search = useDebouncedValue(filters.search);
  const query = useTransactions(useMemo(() => toTransactionQuery({ ...filters, search }, today), [filters, search, today]));
  const { transactions, totals, total, fetchNextPage, hasNextPage, isFetchingNextPage, isPlaceholderData } = query;

  const isByDay = filters.sort === '-date' || filters.sort === 'date';
  const items = useMemo<ListItem[]>(
    () =>
      isByDay
        ? groupByDay(transactions, timezone)
        : transactions.map((transaction, index) => ({
            type: 'transaction',
            transaction,
            isFirst: index === 0,
            isLast: index === transactions.length - 1,
          })),
    [transactions, timezone, isByDay],
  );
  const renderItem = useCallback<ListRenderItem<ListItem>>(
    ({ item }) =>
      item.type === 'day' ? (
        <DayHeading day={item.day} />
      ) : (
        <CardPart isFirst={item.isFirst} isLast={item.isLast}>
          <TransactionRow transaction={item.transaction} showDay={!isByDay} divided={!item.isFirst} />
        </CardPart>
      ),
    [isByDay],
  );

  const isNarrowed = activeChips(filters).length > 0 || filters.search !== '';
  const clear = () => setFilters({ ...DEFAULT_TRANSACTION_FILTERS, period: 'all', sort: filters.sort });
  const isLoading = query.isPending || (isPlaceholderData && transactions.length === 0);

  return (
    <Screen
      fixed
      adds
      header={
        <PageHeader
          title={t(isDesktop ? 'nav.transactions' : 'nav.activity')}
          actions={
            // Phones have the round button.
            isDesktop &&
            Platform.OS === 'web' &&
            !isReadOnly && <Button kind="secondary" icon="plus" label={t('transactions.add')} onPress={() => openSheet({ mode: 'add' })} style={styles.add} />
          }
        />
      }
    >
      <View style={styles.tools}>
        <View style={styles.search}>
          <View style={styles.searchField}>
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
          <IconButton icon="filter" label={t('filters.open')} onPress={() => setFiltering(true)} />
        </View>
        <FilterChips filters={filters} onChange={setFilters} />
      </View>

      {isLoading && !query.isError ? (
        <ListSkeleton />
      ) : query.isError && transactions.length === 0 ? (
        <View style={styles.message}>
          <ErrorState title={t('transactions.loadError')} error={query.error} onRetry={() => void query.refetch()} />
        </View>
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={keyOf}
          refreshControl={refreshControl}
          style={isPlaceholderData && styles.old}
          contentContainerStyle={styles.list}
          initialNumToRender={14}
          maxToRenderPerBatch={12}
          windowSize={3}
          onEndReachedThreshold={1}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage && !isPlaceholderData) void fetchNextPage();
          }}
          ListHeaderComponent={
            <View style={styles.head}>
              <ReviewNotice />
              {query.isError && <LoadFailed error={query.error} onRetry={() => void query.refetch()} />}
              {transactions.length > 0 && <Totals totals={totals} total={total} />}
            </View>
          }
          ListEmptyComponent={
            <View style={styles.message}>
              {isNarrowed ? (
                  <EmptyState
                    title={t('transactions.noneMatch')}
                    actions={<Button kind="secondary" label={t('filters.clear')} onPress={clear} />}
                  >
                    {t('transactions.noneMatchBody')}
                  </EmptyState>
                ) : (
                  <EmptyState
                    title={t('transactions.none')}
                    actions={!isReadOnly && <Button icon="plus" label={t('transactions.add')} onPress={() => openSheet({ mode: 'add' })} />}
                  >
                    {t('transactions.noneBody')}
                  </EmptyState>
                )}
            </View>
          }
          ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={styles.more} aria-label={t('common.loading')} /> : null}
        />
      )}

      <FilterSheet visible={isFiltering} onClose={() => setFiltering(false)} filters={filters} onApply={setFilters} />
    </Screen>
  );
}

const keyOf = (item: ListItem) => (item.type === 'day' ? item.day : item.transaction.id);

/** One row of a card that is as long as its day, so that the list can still leave out the rows out of view. */
function CardPart({ isFirst, isLast, children }: { isFirst: boolean; isLast: boolean; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.part,
        { backgroundColor: theme.card, borderColor: theme.hair },
        isFirst && styles.firstPart,
        isLast && styles.lastPart,
      ]}
    >
      {children}
    </View>
  );
}

const DayHeading = memo(function DayHeading({ day }: { day: Day }) {
  const theme = useTheme();
  const { t, language } = useTranslation();
  const today = useToday();
  const name = day === today ? t('common.today') : day === addDays(today, -1) ? t('common.yesterday') : null;
  const date = formatLongDay(day, language, today);
  return (
    <View style={[styles.day, { backgroundColor: theme.bg }]}>
      <Text size="label" weight="semibold" tone="dim" heading={2}>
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
        <Skeleton height={56} />
        <Card>
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <Skeleton key={row} height={44} />
          ))}
        </Card>
      </Loading>
    </View>
  );
}

const styles = StyleSheet.create({
  add: { marginRight: space.md },
  tools: { gap: space.xs, paddingHorizontal: space.lg, paddingBottom: space.sm },
  search: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  searchField: { flex: 1 },
  list: { paddingBottom: ADD_SPACE },
  message: { paddingHorizontal: space.lg },
  part: { marginHorizontal: space.lg, overflow: 'hidden', borderLeftWidth: StyleSheet.hairlineWidth, borderRightWidth: StyleSheet.hairlineWidth },
  firstPart: { borderTopWidth: StyleSheet.hairlineWidth, borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card },
  lastPart: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomLeftRadius: radius.card, borderBottomRightRadius: radius.card },
  old: { opacity: 0.5 },
  head: { gap: space.md, paddingHorizontal: space.lg, paddingBottom: space.sm },
  day: { paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.sm },
  more: { padding: space.lg },
  skeleton: { paddingHorizontal: space.lg },
});
