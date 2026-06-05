import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  TouchableOpacity, SectionList, ActivityIndicator, Alert, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/constants/theme';
import { CATEGORY_LIST, resolveCategory, resolveCategoryKey } from '@/constants/categories';
import { useAppStore } from '@/store';
import { useIsAdmin } from '@/hooks/use-me';
import {
  useTransactions,
  useSupportedCategories,
  useCreateTransaction,
  useUpdateTransaction,
  useDeleteTransaction,
} from '@/hooks/use-transactions';
import { fmt } from '@/components/primitives';
import { format, subDays, isAfter, startOfMonth } from 'date-fns';
import { localDateOf, localTimeOf } from '@/lib/period';
import { MoreIcon, PlusIcon } from '@/components/icons';
import { CategoryBadge } from '@/components/CategoryBadge';
import { TransactionActionsMenu } from '@/components/TransactionActionsMenu';
import { AddTransactionSheet } from '@/components/AddTransactionSheet';
import { useRefreshControl } from '@/components/AppRefreshControl';
import type { Transaction } from '@/types';

const DATE_CHIPS = [
  { id: 'all', label: 'All' },
  { id: '7d',  label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: 'mtd', label: 'Apr' },
];

const CAT_CHIPS = [
  { id: 'all', label: 'All' },
  ...CATEGORY_LIST.filter((c) => c.key !== 'income').map((c) => ({ id: c.key, label: c.label.split(' ')[0] })),
];

function weekdayDate(iso: string) {
  return format(new Date(iso + 'T00:00:00'), 'EEEE, MMM d');
}

export default function TransactionsScreen() {
  const isDark = useAppStore((s) => s.isDark);
  const isAdmin = useIsAdmin();
  const t = useThemeColors(isDark);

  const { transactions, fetchNextPage, hasNextPage, isFetchingNextPage } = useTransactions();
  const supportedCategories = useSupportedCategories();
  const createTx = useCreateTransaction();
  const updateTx = useUpdateTransaction();
  const deleteTx = useDeleteTransaction();
  // Hoisted above the empty/list conditional so the hook is called unconditionally.
  const refreshControl = useRefreshControl();

  const [menuTx, setMenuTx] = useState<Transaction | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const confirmRemove = (id: string, merchant: string) => {
    const title = 'Delete transaction';
    const message = `Remove "${merchant}"? This can't be undone.`;
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) {
        deleteTx.mutate(id);
      }
      return;
    }
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTx.mutate(id) },
    ]);
  };

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  };

  const handleCreate = (draft: Parameters<typeof createTx.mutate>[0]) => {
    createTx.mutate(draft, {
      onSuccess: () => setAddOpen(false),
      onError: () => {
        const msg = "We couldn't save that transaction. Please try again.";
        if (Platform.OS === 'web') {
          if (typeof window !== 'undefined') window.alert(msg);
        } else {
          Alert.alert('Could not add transaction', msg);
        }
      },
    });
  };

  const [dateFilter, setDateFilter] = useState('mtd');
  const [catFilter,  setCatFilter]  = useState('all');
  const [query,      setQuery]      = useState('');

  const filtered = useMemo(() => {
    let txs = [...transactions];
    const now = new Date();

    if (dateFilter === '7d') {
      const cutoff = subDays(now, 7);
      txs = txs.filter((t) => isAfter(new Date(t.transactionDate), cutoff));
    } else if (dateFilter === '30d') {
      const cutoff = subDays(now, 30);
      txs = txs.filter((t) => isAfter(new Date(t.transactionDate), cutoff));
    } else if (dateFilter === 'mtd') {
      const monthStart = startOfMonth(now);
      txs = txs.filter((t) => new Date(t.transactionDate) >= monthStart);
    }

    if (catFilter !== 'all') txs = txs.filter((t) => resolveCategoryKey(t.category) === catFilter);

    if (query.trim()) {
      const q = query.toLowerCase();
      txs = txs.filter((t) =>
        t.merchant.toLowerCase().includes(q) ||
        (t.note?.toLowerCase().includes(q) ?? false)
      );
    }

    return txs;
  }, [transactions, dateFilter, catFilter, query]);

  const sections = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach((tx) => {
      const localDay = localDateOf(tx.transactionDate);
      if (!groups[localDay]) groups[localDay] = [];
      groups[localDay].push(tx);
    });
    return Object.entries(groups)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, data]) => ({ title: date, data }));
  }, [filtered]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: t.bg }]} edges={['top']}>
      <View>
        <View style={styles.header}>
          <Text style={[styles.headerSub, { color: t.dim }]}>ACTIVITY</Text>
          <Text style={[styles.headerTitle, { color: t.ink }]}>Transactions</Text>
        </View>

        <View style={[styles.searchBar, { backgroundColor: isDark ? 'rgba(245,241,232,0.06)' : '#EEE8DF' }]}>
          <Text style={{ fontSize: 14, marginRight: 8, color: t.dim }}>⌕</Text>
          <TextInput
            style={[styles.searchInput, { color: t.ink }]}
            placeholder="Search merchants, notes…"
            placeholderTextColor={t.dim}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Text style={{ color: t.dim, fontSize: 14 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}
        >
          {DATE_CHIPS.map((c) => {
            const on = dateFilter === c.id;
            return (
              <TouchableOpacity
                key={c.id}
                onPress={() => setDateFilter(c.id)}
                style={[styles.chip, {
                  borderColor:       on ? t.accent : t.hair,
                  backgroundColor:   on ? t.accent : 'transparent',
                }]}
              >
                <Text style={[styles.chipText, { color: on ? '#FFF' : t.ink }]}>{c.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={[styles.chipScroll, { marginBottom: 10 }]}
        >
          {CAT_CHIPS.map((c) => {
            const on = catFilter === c.id;
            return (
              <TouchableOpacity
                key={c.id}
                onPress={() => setCatFilter(on && c.id !== 'all' ? 'all' : c.id)}
                style={[styles.chip, {
                  borderColor:     on ? t.ink : t.hair,
                  backgroundColor: on ? t.ink : 'transparent',
                }]}
              >
                <Text style={[styles.chipText, { color: on ? t.bg : t.dim }]}>{c.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {sections.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[styles.emptyText, { color: t.dim }]}>No transactions match this filter.</Text>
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
            <ActivityIndicator style={{ paddingVertical: 16 }} color="#8A8275" />
          ) : null}
          renderSectionHeader={({ section }) => {
            const dayTotal = section.data.reduce((s, tx) => s + (tx.amount < 0 ? tx.amount : 0), 0);
            return (
              <View style={styles.dayHeader}>
                <Text style={[styles.dayLabel, { color: t.dim }]}>{weekdayDate(section.title)}</Text>
                <Text style={[styles.dayTotal, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>
                  {fmt(dayTotal, { sign: true, cents: false })}
                </Text>
              </View>
            );
          }}
          renderItem={({ item, index, section }) => {
            const cat = resolveCategory(item.category);
            const isLast = index === section.data.length - 1;
            return (
              <View style={[
                styles.txWrapper,
                { backgroundColor: t.card, borderColor: t.hair },
                index === 0 && styles.txFirst,
                isLast && styles.txLast,
              ]}>
                <View style={[styles.txInner, !isLast && { borderBottomWidth: 0.5, borderBottomColor: t.hair }]}>
                  <CategoryBadge category={item.category} size={38} radius={10} />

                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={styles.txMerchantRow}>
                      <Text style={[styles.merchant, { color: t.ink }]} numberOfLines={1}>
                        {item.merchant}
                      </Text>
                      {item.source && (
                        <Text style={[styles.source, { color: t.dim }]}>
                          {item.source === 'email' ? '✉' : '💬'}
                        </Text>
                      )}
                    </View>
                    <Text style={[styles.catMeta, { color: t.dim }]}>
                      {cat.label} · {localTimeOf(item.transactionDate)}{item.note ? ` · ${item.note}` : ''}
                    </Text>
                  </View>

                  <Text style={[
                    styles.amount,
                    { color: item.amount > 0 ? t.pos : t.ink, fontFamily: 'JetBrainsMonoMedium' },
                  ]}>
                    {fmt(item.amount, { sign: item.amount > 0 })}
                  </Text>

                  {isAdmin && (
                    <TouchableOpacity
                      onPress={() => setMenuTx(item)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      style={styles.trashBtn}
                      accessibilityLabel={`Options for ${item.merchant}`}
                    >
                      <MoreIcon color={t.dim} size={18} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Add-transaction FAB — available to every user so cash / manual records
          can be logged without connecting email. */}
      <TouchableOpacity
        onPress={() => setAddOpen(true)}
        activeOpacity={0.85}
        style={[styles.fab, { backgroundColor: t.accent }]}
        accessibilityRole="button"
        accessibilityLabel="Add transaction"
      >
        <PlusIcon color="#FFF" size={24} />
      </TouchableOpacity>

      <AddTransactionSheet
        visible={addOpen}
        isDark={isDark}
        supportedCategories={supportedCategories}
        submitting={createTx.isPending}
        onClose={() => setAddOpen(false)}
        onSubmit={handleCreate}
      />

      <TransactionActionsMenu
        transaction={menuTx}
        supportedCategories={supportedCategories}
        isDark={isDark}
        onClose={() => setMenuTx(null)}
        onChangeType={(id, transactionType) => updateTx.mutate({ id, patch: { transactionType } })}
        onChangeCategory={(id, category) => updateTx.mutate({ id, patch: { category } })}
        onChangeNote={(id, note) => updateTx.mutate({ id, patch: { note } })}
        onDelete={confirmRemove}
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
  chipScroll: { height: 36, marginBottom: 6 },
  chipRow: { paddingHorizontal: 16, gap: 6, alignItems: 'center' },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    borderWidth: 0.5,
  },
  chipText: { fontSize: 13, fontFamily: 'InterMedium' },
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
    bottom: Platform.OS === 'web' ? 24 : Platform.OS === 'ios' ? 100 : 80,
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
