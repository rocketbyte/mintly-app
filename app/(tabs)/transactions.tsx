import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SectionList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { CATEGORIES, CATEGORY_LIST } from '../../constants/categories';
import { useAppStore } from '../../store';
import { Chip, fmt } from '../../components/primitives';
import TransactionItem from '../../components/TransactionItem';
import { format, subDays, isAfter, startOfMonth } from 'date-fns';

const DATE_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
];

export default function TransactionsScreen() {
  const { isDark, transactions } = useAppStore();
  const [dateFilter, setDateFilter] = useState('month');
  const [catFilter, setCatFilter] = useState('all');
  const [query, setQuery] = useState('');

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const ink = isDark ? Colors.inkDark : Colors.ink;
  const inputBg = isDark ? '#1E1E1E' : '#FFF';

  const filtered = useMemo(() => {
    let txs = [...transactions];
    const now = new Date();

    if (dateFilter === 'today') {
      txs = txs.filter((t) => t.date === format(now, 'yyyy-MM-dd'));
    } else if (dateFilter === 'week') {
      const cutoff = subDays(now, 7);
      txs = txs.filter((t) => isAfter(new Date(t.date + 'T00:00:00'), cutoff));
    } else if (dateFilter === 'month') {
      const monthStart = startOfMonth(now);
      txs = txs.filter((t) => isAfter(new Date(t.date + 'T00:00:00'), monthStart) || t.date === format(monthStart, 'yyyy-MM-dd'));
    }

    if (catFilter !== 'all') {
      txs = txs.filter((t) => t.category === catFilter);
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      txs = txs.filter((t) =>
        t.merchant.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.note?.toLowerCase().includes(q) ?? false)
      );
    }

    return txs;
  }, [transactions, dateFilter, catFilter, query]);

  // Group by date
  const sections = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach((t) => {
      if (!groups[t.date]) groups[t.date] = [];
      groups[t.date].push(t);
    });
    return Object.entries(groups)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, data]) => ({
        title: format(new Date(date + 'T00:00:00'), 'EEEE, MMM d'),
        data,
      }));
  }, [filtered]);

  const totalFiltered = useMemo(
    () => filtered.filter((t) => !t.is_income).reduce((s, t) => s + Math.abs(t.amount), 0),
    [filtered]
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: ink }]}>Activity</Text>
        <Text style={[styles.totalAmount, { color: Colors.accent }]}>{fmt(totalFiltered)}</Text>
      </View>

      {/* Search */}
      <View style={[styles.searchBar, { backgroundColor: inputBg }]}>
        <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: ink }]}
          placeholder="Search transactions…"
          placeholderTextColor={Colors.muted}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Text style={{ fontSize: 16, color: Colors.muted }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Date filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={{ paddingHorizontal: 16 }}>
        {DATE_FILTERS.map((f) => (
          <Chip
            key={f.value}
            label={f.label}
            active={dateFilter === f.value}
            onPress={() => setDateFilter(f.value)}
            dark={isDark}
          />
        ))}
        <View style={{ width: 8 }} />
        {CATEGORY_LIST.map((cat) => (
          <Chip
            key={cat.key}
            label={cat.emoji + ' ' + cat.label}
            active={catFilter === cat.key}
            onPress={() => setCatFilter(catFilter === cat.key ? 'all' : cat.key)}
            dark={isDark}
          />
        ))}
      </ScrollView>

      {/* Transaction list */}
      {sections.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 48, marginBottom: 12 }}>🔍</Text>
          <Text style={[styles.emptyTitle, { color: ink }]}>No transactions found</Text>
          <Text style={[styles.emptySubtitle, { color: Colors.muted }]}>Try adjusting your filters</Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: Colors.muted }]}>{section.title}</Text>
              <View style={[styles.divider, { backgroundColor: isDark ? '#333' : '#EEE8DF' }]} />
            </View>
          )}
          renderItem={({ item }) => (
            <View style={[styles.txContainer, { backgroundColor: isDark ? '#1A1A1A' : '#FFF' }]}>
              <TransactionItem transaction={item} dark={isDark} />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 26,
    fontFamily: 'InterBold',
    letterSpacing: -0.5,
  },
  totalAmount: {
    fontSize: 20,
    fontFamily: 'InterBold',
    letterSpacing: -0.3,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter',
  },
  chipRow: {
    marginBottom: 12,
    maxHeight: 44,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: 'InterMedium',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  divider: {
    flex: 1,
    height: 1,
  },
  txContainer: {
    borderRadius: 12,
    marginBottom: 2,
    overflow: 'hidden',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: 'InterSemiBold',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: 'Inter',
  },
});
