import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, SectionList, ActivityIndicator, Alert, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/constants/theme';
import { useAppStore } from '@/store';
import { useIsAdmin } from '@/hooks/use-me';
import {
  useTransactions,
  useSupportedCategories,
  useCreateTransaction,
  useUpdateTransaction,
  useDeleteTransaction,
} from '@/hooks/use-transactions';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { countsAsSpending, isCardPayment } from '@/lib/card-figures';
import { fmt } from '@/components/primitives';
import { format, subDays, startOfMonth, endOfMonth, subMonths, type Locale } from 'date-fns';
import { es as esDateFns } from 'date-fns/locale';
import { localDateOf, localTimeOf, toIsoDate } from '@/lib/period';
import { useTranslation, useCategoryLabel } from '@/lib/i18n';
import type { TransactionFilters } from '@/lib/transaction-filters';
import { useToday } from '@/hooks/use-today';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { TransactionQuery } from '@/services';
import { MoreIcon, PinIcon, PlusIcon, RepeatIcon } from '@/components/icons';
import { CategoryBadge } from '@/components/CategoryBadge';
import { TransactionActionsMenu } from '@/components/TransactionActionsMenu';
import { TransactionOptionInfoSheet } from '@/components/TransactionOptionInfoSheet';
import type { ExplanationKey } from '@/constants/transaction-explanations';
import { AddTransactionSheet } from '@/components/AddTransactionSheet';
import { useWalletContext } from '@/hooks/use-wallets';
import { TransactionFiltersBar } from '@/components/TransactionFiltersBar';
import { useRefreshControl } from '@/components/AppRefreshControl';
import type { Transaction } from '@/types';

function weekdayDate(iso: string, locale?: Locale) {
  return format(new Date(iso + 'T00:00:00'), 'EEEE, MMM d', { locale });
}

/**
 * Maps the screen's filter UI state to the server query params. Date ids map to
 * an inclusive [startDate, endDate] (YYYY-MM-DD); `all` omits the date bounds.
 * The type filter maps to the flag params (`isFixedExpense` / `isRecurrent`);
 * only `true` is ever sent — "all" simply omits both.
 */
function buildTransactionFilters(
  { date: dateFilter, category: catFilter, type: typeFilter }: TransactionFilters,
  search: string,
): TransactionQuery {
  const now = new Date();
  let startDate: string | undefined;
  let endDate: string | undefined;
  if (dateFilter === '7d') {
    startDate = toIsoDate(subDays(now, 7));
    endDate = toIsoDate(now);
  } else if (dateFilter === '30d') {
    startDate = toIsoDate(subDays(now, 30));
    endDate = toIsoDate(now);
  } else if (dateFilter === 'mtd') {
    startDate = toIsoDate(startOfMonth(now));
    endDate = toIsoDate(now);
  } else if (dateFilter === 'lastMonth') {
    const prev = subMonths(now, 1);
    startDate = toIsoDate(startOfMonth(prev));
    endDate = toIsoDate(endOfMonth(prev));
  }
  return {
    category: catFilter !== 'all' ? catFilter : undefined,
    search: search.trim() || undefined,
    startDate,
    endDate,
    isFixedExpense: typeFilter === 'fixed' ? true : undefined,
    isRecurrent: typeFilter === 'recurrent' ? true : undefined,
  };
}

export default function TransactionsScreen() {
  const isDark = useAppStore((s) => s.isDark);
  const { isReadOnly } = useWalletContext();
  const isAdmin = useIsAdmin();
  const c = useThemeColors(isDark);
  const { t, language } = useTranslation();
  const categoryLabel = useCategoryLabel();
  const dfnsLocale = language === 'es' ? esDateFns : undefined;

  const selection = useAppStore((s) => s.transactionFilters);
  const setFilters = useAppStore((s) => s.setTransactionFilters);
  const query = selection.search;
  const today = useToday();
  const debouncedQuery = useDebouncedValue(query, 250);

  // Server-side filter params; changing any starts a fresh paginated query that
  // fetches only matching rows (no client-side over-fetch + in-memory filtering).
  const filters = useMemo(
    () => buildTransactionFilters(selection, debouncedQuery),
    [selection.date, selection.category, selection.type, debouncedQuery, today],
  );

  const { transactions, fetchNextPage, hasNextPage, isFetchingNextPage } = useTransactions(filters);
  const supportedCategories = useSupportedCategories();
  const cards = useCreditCards().data ?? [];
  const createTx = useCreateTransaction();
  const updateTx = useUpdateTransaction();
  const deleteTx = useDeleteTransaction();
  // Hoisted above the empty/list conditional so the hook is called unconditionally.
  const refreshControl = useRefreshControl();

  const [menuTx, setMenuTx] = useState<Transaction | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // One-time, plain-language explanation after applying a transaction option.
  const seenExplanations = useAppStore((s) => s.seenExplanations);
  const markExplanationSeen = useAppStore((s) => s.markExplanationSeen);
  const [explanationKey, setExplanationKey] = useState<ExplanationKey | null>(null);
  const explain = (key: ExplanationKey) => {
    if (seenExplanations[key]) return;
    markExplanationSeen(key);
    // Open after the options menu's close animation so the two sheets don't overlap.
    setTimeout(() => setExplanationKey(key), 280);
  };

  const confirmRemove = (id: string, merchant: string) => {
    const title = t('transactions.deleteTitle');
    const message = t('transactions.deleteMessage', { merchant });
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) {
        deleteTx.mutate(id);
      }
      return;
    }
    Alert.alert(title, message, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => deleteTx.mutate(id) },
    ]);
  };

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  };

  const handleCreate = (draft: Parameters<typeof createTx.mutate>[0]) => {
    createTx.mutate(draft, {
      onSuccess: () => setAddOpen(false),
      onError: () => {
        const msg = t('transactions.couldNotAddMessage');
        if (Platform.OS === 'web') {
          if (typeof window !== 'undefined') window.alert(msg);
        } else {
          Alert.alert(t('transactions.couldNotAddTitle'), msg);
        }
      },
    });
  };

  // Rows arrive already filtered from the server; we only group them by day for
  // the section list. Grouping and per-day totals are unchanged.
  const sections = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    transactions.forEach((tx) => {
      const localDay = localDateOf(tx.transactionDate);
      if (!groups[localDay]) groups[localDay] = [];
      groups[localDay].push(tx);
    });
    return Object.entries(groups)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, data]) => ({ title: date, data }));
  }, [transactions]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]} edges={[]}>
      <View>
        <View style={styles.header}>
          <Text style={[styles.headerSub, { color: c.dim }]}>{t('transactions.activity')}</Text>
          <Text style={[styles.headerTitle, { color: c.ink }]}>{t('transactions.title')}</Text>
        </View>

        <View style={[styles.searchBar, { backgroundColor: c.field }]}>
          <Text style={{ fontSize: 14, marginRight: 8, color: c.dim }}>⌕</Text>
          <TextInput
            style={[styles.searchInput, { color: c.ink }]}
            placeholder={t('transactions.searchPlaceholder')}
            placeholderTextColor={c.dim}
            value={query}
            onChangeText={(search) => setFilters({ search })}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setFilters({ search: '' })}>
              <Text style={{ color: c.dim, fontSize: 14 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <TransactionFiltersBar
          isDark={isDark}
          dateFilter={selection.date}
          catFilter={selection.category}
          typeFilter={selection.type}
          supportedCategories={supportedCategories}
          onChangeDate={(date) => setFilters({ date })}
          onChangeCategory={(category) => setFilters({ category })}
          onChangeType={(type) => setFilters({ type })}
        />
      </View>

      {sections.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[styles.emptyText, { color: c.dim }]}>{t('transactions.noneMatch')}</Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.listContent}
          refreshControl={refreshControl}
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={isFetchingNextPage ? (
            <ActivityIndicator style={{ paddingVertical: 16 }} color="#64766D" />
          ) : null}
          renderSectionHeader={({ section }) => {
            const dayTotal = section.data.reduce((s, tx) => s + (countsAsSpending(tx) ? tx.amount : 0), 0);
            return (
              <View style={styles.dayHeader}>
                <Text style={[styles.dayLabel, { color: c.dim }]}>{weekdayDate(section.title, dfnsLocale)}</Text>
                <Text style={[styles.dayTotal, { color: c.dim, fontFamily: 'JetBrainsMono' }]}>
                  {fmt(dayTotal, { sign: true, cents: false })}
                </Text>
              </View>
            );
          }}
          renderItem={({ item, index, section }) => {
            const isLast = index === section.data.length - 1;
            return (
              <View style={[
                styles.txWrapper,
                { backgroundColor: c.card, borderColor: c.hair },
                index === 0 && styles.txFirst,
                isLast && styles.txLast,
              ]}>
                <View style={[styles.txInner, !isLast && { borderBottomWidth: 0.5, borderBottomColor: c.hair }]}>
                  <CategoryBadge category={item.category} size={38} radius={10} dark={isDark} />

                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={styles.txMerchantRow}>
                      <Text style={[styles.merchant, { color: c.ink }]} numberOfLines={1}>
                        {item.merchant}
                      </Text>
                      {item.source && (
                        <Text style={[styles.source, { color: c.dim }]}>
                          {item.source === 'email' ? '✉' : '💬'}
                        </Text>
                      )}
                      {item.isFixedExpense && (
                        <PinIcon color={c.accent} size={13} />
                      )}
                      {item.isRecurrent && (
                        <RepeatIcon color={c.accent} size={13} />
                      )}
                    </View>
                    <Text style={[styles.catMeta, { color: c.dim }]}>
                      {isCardPayment(item) ? t('transactions.cardPayment') : categoryLabel(item.category)} · {localTimeOf(item.transactionDate)}{item.note ? ` · ${item.note}` : ''}
                    </Text>
                  </View>

                  <Text style={[
                    styles.amount,
                    { color: isCardPayment(item) ? c.ink : item.amount > 0 ? c.pos : c.neg, fontFamily: 'JetBrainsMonoMedium' },
                  ]}>
                    {fmt(item.amount, { sign: item.amount > 0 })}
                  </Text>

                  {isAdmin && !isReadOnly && (
                    <TouchableOpacity
                      onPress={() => setMenuTx(item)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      style={styles.trashBtn}
                      accessibilityLabel={t('transactions.optionsFor', { merchant: item.merchant })}
                    >
                      <MoreIcon color={c.dim} size={18} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Add-transaction FAB — hidden in a shared wallet (members are read-only). */}
      {!isReadOnly && <TouchableOpacity
        onPress={() => setAddOpen(true)}
        activeOpacity={0.85}
        style={[styles.fab, { backgroundColor: c.accent }]}
        accessibilityRole="button"
        accessibilityLabel={t('transactions.addTransaction')}
      >
        <PlusIcon color="#FFF" size={24} />
      </TouchableOpacity>}

      <AddTransactionSheet
        visible={addOpen}
        isDark={isDark}
        supportedCategories={supportedCategories}
        cards={cards}
        submitting={createTx.isPending}
        onClose={() => setAddOpen(false)}
        onSubmit={handleCreate}
      />

      <TransactionActionsMenu
        transaction={menuTx}
        supportedCategories={supportedCategories}
        cards={cards}
        isDark={isDark}
        onClose={() => setMenuTx(null)}
        onChangeType={(id, transactionType) => { updateTx.mutate({ id, patch: { transactionType } }); explain('transactionType'); }}
        onChangeCategory={(id, category) => { updateTx.mutate({ id, patch: { category } }); explain('category'); }}
        onChangeNote={(id, note) => updateTx.mutate({ id, patch: { note } })}
        onConvert={(id, amount) => { updateTx.mutate({ id, patch: { amount } }); explain('convert'); }}
        onToggleFixedExpense={(id, isFixedExpense) => { updateTx.mutate({ id, patch: { isFixedExpense } }); if (isFixedExpense) explain('fixedExpense'); }}
        onToggleRecurrent={(id, isRecurrent) => { updateTx.mutate({ id, patch: { isRecurrent } }); if (isRecurrent) explain('recurrent'); }}
        onMarkCardPayment={(id, creditCardId) => { updateTx.mutate({ id, patch: { creditCardId, cardRole: 'payment' } }); explain('cardPayment'); }}
        // Both, because a payment whose card was deleted has a role and no card.
        onRemoveCard={(id) => updateTx.mutate({ id, patch: { creditCardId: null, cardRole: null } })}
        onDelete={confirmRemove}
      />

      <TransactionOptionInfoSheet
        optionKey={explanationKey}
        isDark={isDark}
        onClose={() => setExplanationKey(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  headerSub: { fontSize: 12, fontFamily: 'InterMedium', letterSpacing: 0.5, marginBottom: 2 },
  headerTitle: { fontSize: 26, fontFamily: 'InterBold', letterSpacing: -0.8 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 38,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: 'Inter' },
  listContent: { paddingHorizontal: 16, paddingBottom: 40 },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  dayLabel: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.4, textTransform: 'uppercase' },
  dayTotal: { fontSize: 12 },
  txWrapper: {
    borderLeftWidth: 0.5,
    borderRightWidth: 0.5,
    overflow: 'hidden',
  },
  txFirst: { borderTopWidth: 0.5, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  txLast: { borderBottomWidth: 0.5, borderBottomLeftRadius: 16, borderBottomRightRadius: 16, marginBottom: 14 },
  txInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  txMerchantRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 2 },
  merchant: { fontSize: 15, fontFamily: 'InterMedium', letterSpacing: -0.2, flexShrink: 1 },
  source: { fontSize: 11 },
  catMeta: { fontSize: 12, fontFamily: 'Inter' },
  amount: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.3 },
  trashBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
    marginRight: -4,
    opacity: 0.6,
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  emptyText: { fontSize: 14, fontFamily: 'Inter' },
  fab: {
    position: 'absolute',
    right: 20,
    // Sits just clear of the tab bar icons — about as low as it goes without
    // overlapping them.
    bottom: Platform.OS === 'web' ? 10 : Platform.OS === 'ios' ? 80 : 60,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 6,
  },
});
