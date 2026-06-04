import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors } from '@/constants/colors';
import { CATEGORY_LIST, type CategoryKey } from '@/constants/categories';
import { useAppStore } from '@/store';
import { useThemeColors } from '@/constants/theme';
import { fmt } from '@/components/primitives';
import { Slider } from '@/components/primitives/Slider';

const LIMIT_MAX = 10000;
const LIMIT_STEP = 50;
const CATEGORY_STEP = 25;
const DAYS_IN_MONTH = 30;

const EXPENSE_CATEGORIES = CATEGORY_LIST.filter((c) => c.key !== 'income' && c.key !== 'other');

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export default function BudgetSetupScreen() {
  const { isDark, budget, user, signOut, saveBudget, fetchBudget } = useAppStore();
  const t = useThemeColors(isDark);

  const [monthlyLimit, setMonthlyLimit] = useState<number>(budget?.totalBudget ?? 3800);
  const [catBudgets, setCatBudgets] = useState<Record<string, number>>(
    () => Object.fromEntries((budget?.categories ?? []).map((bc) => [bc.category, bc.budget])),
  );
  const [status, setStatus] = useState<SaveStatus>('idle');

  // Once the user touches a control we own local state and stop re-hydrating
  // from the store (autosave keeps the server in sync from here on).
  const dirtyRef = useRef(false);

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const ink = isDark ? Colors.inkDark : Colors.ink;
  const sectionBg = isDark ? '#1A1A1A' : '#FFF';

  const totalSpent = budget?.totalSpent ?? 0;
  const remaining = monthlyLimit - totalSpent;
  const now = new Date();
  const monthLabel = MONTH_NAMES[now.getMonth()];
  const categoryMax = Math.max(2000, Math.ceil(monthlyLimit / 100) * 100);

  // Load the current budget at routing time so the screen opens against fresh
  // server state rather than whatever was cached at sign-in.
  useEffect(() => {
    void fetchBudget();
  }, [fetchBudget]);

  // Hydrate controls from the fetched budget — but never clobber in-progress edits.
  useEffect(() => {
    if (!budget || dirtyRef.current) return;
    setMonthlyLimit(budget.totalBudget);
    setCatBudgets(Object.fromEntries(budget.categories.map((bc) => [bc.category, bc.budget])));
  }, [budget]);

  // Persist the current draft. Called on each slider release (instant autosave).
  const persist = useCallback(
    async (limit: number, cats: Record<string, number>) => {
      setStatus('saving');
      try {
        const categories = EXPENSE_CATEGORIES.map((c) => ({
          category: c.key as CategoryKey,
          budget: Math.round(cats[c.key] ?? 0),
        })).filter((c) => c.budget > 0);

        await saveBudget({
          year: now.getFullYear(),
          month: now.getMonth() + 1,
          limitAmount: Math.round(limit),
          categories,
        });
        setStatus('saved');
      } catch {
        setStatus('error');
      }
    },
    // `now` is stable enough within a screen session; saveBudget is stable.
    [saveBudget], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const commitLimit = (value: number) => {
    dirtyRef.current = true;
    void persist(value, catBudgets);
  };

  const commitCat = (key: string, value: number) => {
    dirtyRef.current = true;
    const next = { ...catBudgets, [key]: value };
    void persist(monthlyLimit, next);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top', 'bottom']}>
      <View style={styles.navBar}>
        <View style={styles.navSide}>
          <SaveStatusPill status={status} />
        </View>
        <Text style={[styles.navTitle, { color: ink }]}>Budget Setup</Text>
        <View style={[styles.navSide, styles.navSideRight]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.doneBtn}>
            <Text style={[styles.doneText, { color: Colors.accent }]}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          {budget?.isCarriedForward && (
            <View style={[styles.banner, { backgroundColor: isDark ? '#23211B' : '#F4EEDF' }]}>
              <Text style={[styles.bannerText, { color: ink }]}>
                Carried over from last month. Save to set it for {monthLabel}.
              </Text>
            </View>
          )}

          {status === 'error' && (
            <View style={[styles.banner, { backgroundColor: isDark ? '#3A2222' : '#F6E2E2' }]}>
              <Text style={[styles.bannerText, { color: Colors.neg }]}>
                Couldn’t save your last change. Adjust a slider to try again.
              </Text>
            </View>
          )}

          <View style={[styles.section, { backgroundColor: sectionBg }]}>
            <Text style={[styles.sectionLabel, { color: Colors.muted }]}>BUDGET PERIOD</Text>
            <View style={styles.periodRow}>
              {['Weekly', 'Monthly', 'Custom'].map((p) => (
                <View
                  key={p}
                  style={[styles.periodChip, p === 'Monthly' && { backgroundColor: Colors.accent }]}
                >
                  <Text style={[styles.periodText, p === 'Monthly' ? { color: '#FFF' } : { color: Colors.muted }]}>
                    {p}
                  </Text>
                </View>
              ))}
            </View>
            <Text style={[styles.helpText, { color: Colors.muted }]}>
              This budget repeats every month until you change it.
            </Text>
          </View>

          <View style={[styles.section, { backgroundColor: sectionBg }]}>
            <Text style={[styles.sectionLabel, { color: Colors.muted }]}>MONTHLY LIMIT</Text>
            <View style={styles.limitRow}>
              <Text style={[styles.dollarSign, { color: Colors.accent }]}>$</Text>
              <Text style={[styles.limitValue, { color: ink }]} numberOfLines={1} adjustsFontSizeToFit>
                {monthlyLimit.toLocaleString('en-US')}
              </Text>
            </View>
            <Slider
              value={monthlyLimit}
              min={0}
              max={LIMIT_MAX}
              step={LIMIT_STEP}
              onChange={setMonthlyLimit}
              onSlidingComplete={commitLimit}
              trackColor={isDark ? 'rgba(245,241,232,0.12)' : '#E5DDD0'}
            />
            <View style={styles.limitMeta}>
              <Text style={[styles.limitHint, { color: Colors.muted }]}>
                ~${(monthlyLimit / DAYS_IN_MONTH).toFixed(0)}/day
              </Text>
              <Text style={[styles.limitHint, { color: remaining < 0 ? Colors.neg : Colors.muted }]}>
                {fmt(totalSpent, { cents: false })} spent · {fmt(remaining, { cents: false })} left
              </Text>
            </View>
          </View>

          <View style={[styles.section, { backgroundColor: sectionBg }]}>
            <Text style={[styles.sectionLabel, { color: Colors.muted }]}>CATEGORY LIMITS</Text>
            {EXPENSE_CATEGORIES.map((cat) => {
              const value = catBudgets[cat.key] ?? 0;
              return (
                <View key={cat.key} style={styles.catRow}>
                  <View style={styles.catHeader}>
                    <View style={[styles.catTile, { backgroundColor: cat.tint }]}>
                      <Text style={{ fontSize: 16 }}>{cat.emoji}</Text>
                    </View>
                    <Text style={[styles.catName, { color: ink }]}>{cat.label}</Text>
                    <Text style={[styles.catValue, { color: ink }]}>{fmt(value, { cents: false })}</Text>
                  </View>
                  <Slider
                    value={value}
                    min={0}
                    max={categoryMax}
                    step={CATEGORY_STEP}
                    onChange={(v) => setCatBudgets((prev) => ({ ...prev, [cat.key]: v }))}
                    onSlidingComplete={(v) => commitCat(cat.key, v)}
                    fillColor={cat.color}
                    thumbColor={cat.color}
                    trackColor={isDark ? 'rgba(245,241,232,0.12)' : '#E5DDD0'}
                  />
                </View>
              );
            })}
          </View>

          <View style={[styles.section, { backgroundColor: sectionBg }]}>
            <Text style={[styles.sectionLabel, { color: Colors.muted }]}>ALERTS</Text>
            {[
              { label: 'Over-budget category alerts', sub: 'Notify when any category exceeds its limit' },
              { label: 'Large transaction alert', sub: 'Notify for charges above $150' },
              { label: 'Low balance warning', sub: 'Alert when budget is 90% consumed' },
              { label: 'AI weekly summary', sub: 'Weekly spending digest from Mintly' },
            ].map((item) => (
              <View key={item.label} style={styles.toggleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.toggleLabel, { color: ink }]}>{item.label}</Text>
                  <Text style={[styles.toggleSub, { color: Colors.muted }]}>{item.sub}</Text>
                </View>
                <Switch value trackColor={{ false: '#CCC', true: Colors.accentLight }} thumbColor={Colors.accent} />
              </View>
            ))}
          </View>

          <View style={[styles.section, { backgroundColor: sectionBg }]}>
            <Text style={[styles.sectionLabel, { color: Colors.muted }]}>ACCOUNT</Text>
            {user?.email && (
              <View style={styles.accountRow}>
                <Text style={[styles.accountLabel, { color: Colors.muted }]}>SIGNED IN AS</Text>
                <Text style={[styles.accountValue, { color: ink }]}>{user.email}</Text>
              </View>
            )}
            <TouchableOpacity
              style={[styles.signOutBtn, { borderColor: t.hair }]}
              onPress={() => { void signOut(); }}
              activeOpacity={0.7}
            >
              <Text style={[styles.signOutText, { color: ink }]}>Sign out</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SaveStatusPill({ status }: { status: SaveStatus }) {
  if (status === 'idle') return null;
  const map: Record<Exclude<SaveStatus, 'idle'>, { label: string; color: string }> = {
    saving: { label: 'Saving…', color: Colors.muted },
    saved: { label: 'Saved', color: '#4A7A5C' },
    error: { label: "Couldn’t save", color: Colors.neg },
  };
  const { label, color } = map[status];
  return <Text style={[styles.statusText, { color }]}>{label}</Text>;
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(139,111,71,0.15)',
  },
  navTitle: { fontSize: 16, fontFamily: 'InterSemiBold' },
  navSide: { flex: 1, justifyContent: 'center' },
  navSideRight: { alignItems: 'flex-end' },
  doneBtn: { paddingVertical: 6, paddingHorizontal: 4 },
  doneText: { fontSize: 15, fontFamily: 'InterSemiBold' },
  statusText: { fontSize: 13, fontFamily: 'InterMedium' },
  content: { padding: 16 },
  // Centered, width-capped column reads well on web; full-width on mobile.
  inner: { width: '100%', maxWidth: 600, alignSelf: 'center' },
  banner: { borderRadius: 12, padding: 12, marginBottom: 12 },
  bannerText: { fontSize: 13, fontFamily: 'InterMedium' },
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: 'InterBold',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  helpText: { fontSize: 12, fontFamily: 'Inter', marginTop: 10 },
  periodRow: { flexDirection: 'row', gap: 8 },
  periodChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#F0EDE7',
  },
  periodText: { fontSize: 13, fontFamily: 'InterMedium' },
  limitRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dollarSign: { fontSize: 28, fontFamily: 'InterBold', marginRight: 4 },
  limitValue: { fontSize: 44, fontFamily: 'InterBold', letterSpacing: -1, flex: 1 },
  limitMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  limitHint: { fontSize: 13, fontFamily: 'Inter' },
  catRow: {
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  catHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 2 },
  catTile: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: { flex: 1, fontSize: 14, fontFamily: 'InterMedium' },
  catValue: { fontSize: 14, fontFamily: 'JetBrainsMonoMedium' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  toggleLabel: { fontSize: 14, fontFamily: 'InterMedium', marginBottom: 2 },
  toggleSub: { fontSize: 12, fontFamily: 'Inter' },
  accountRow: { marginBottom: 14 },
  accountLabel: {
    fontSize: 11,
    fontFamily: 'InterSemiBold',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  accountValue: { fontSize: 14, fontFamily: 'InterMedium' },
  signOutBtn: {
    height: 44,
    borderRadius: 12,
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutText: { fontSize: 14, fontFamily: 'InterSemiBold' },
});
