import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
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

export default function BudgetSetupScreen() {
  const { isDark, budget, user, signOut, saveBudget } = useAppStore();
  const t = useThemeColors(isDark);

  const [monthlyLimit, setMonthlyLimit] = useState<number>(budget?.totalBudget ?? 3800);
  const [catBudgets, setCatBudgets] = useState<Record<string, number>>(
    () => Object.fromEntries((budget?.categories ?? []).map((bc) => [bc.category, bc.budget])),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const ink = isDark ? Colors.inkDark : Colors.ink;
  const sectionBg = isDark ? '#1A1A1A' : '#FFF';

  const totalSpent = budget?.totalSpent ?? 0;
  const remaining = monthlyLimit - totalSpent;
  const now = new Date();
  const monthLabel = MONTH_NAMES[now.getMonth()];
  const categoryMax = Math.max(2000, Math.ceil(monthlyLimit / 100) * 100);

  const setCat = (key: string, value: number) =>
    setCatBudgets((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const categories = EXPENSE_CATEGORIES.map((c) => ({
        category: c.key as CategoryKey,
        budget: Math.round(catBudgets[c.key] ?? 0),
      })).filter((c) => c.budget > 0);

      await saveBudget({
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        limitAmount: Math.round(monthlyLimit),
        categories,
      });
      router.back();
    } catch {
      setError('Could not save your budget. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top', 'bottom']}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.cancelBtn} disabled={saving}>
          <Text style={[styles.cancelText, { color: Colors.muted }]}>Cancel</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: ink }]}>Budget Setup</Text>
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: Colors.accent, opacity: saving ? 0.6 : 1 }]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? <ActivityIndicator size="small" color="#FFF" /> : <Text style={styles.saveText}>Save</Text>}
        </TouchableOpacity>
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

          {error && (
            <View style={[styles.banner, { backgroundColor: isDark ? '#3A2222' : '#F6E2E2' }]}>
              <Text style={[styles.bannerText, { color: Colors.neg }]}>{error}</Text>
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
                    onChange={(v) => setCat(cat.key, v)}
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
  cancelBtn: { paddingVertical: 6, paddingHorizontal: 4 },
  cancelText: { fontSize: 15, fontFamily: 'Inter' },
  saveBtn: { minWidth: 64, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, alignItems: 'center' },
  saveText: { color: '#FFF', fontSize: 14, fontFamily: 'InterSemiBold' },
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
