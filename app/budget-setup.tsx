import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors } from '@/constants/colors';
import { CATEGORIES, CATEGORY_LIST } from '@/constants/categories';
import { useAppStore } from '@/store';
import { useThemeColors } from '@/constants/theme';

export default function BudgetSetupScreen() {
  const { isDark, budget, user, signOut } = useAppStore();
  const t = useThemeColors(isDark);
  const [monthlyLimit, setMonthlyLimit] = useState(String(budget?.limit_amount ?? 3800));
  const [catBudgets, setCatBudgets] = useState<Record<string, string>>(
    Object.fromEntries((budget?.categories ?? []).map((bc) => [bc.category, String(bc.budget)]))
  );

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const ink = isDark ? Colors.inkDark : Colors.ink;
  const inputBg = isDark ? '#1E1E1E' : '#FFF';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top', 'bottom']}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.cancelBtn}>
          <Text style={[styles.cancelText, { color: Colors.muted }]}>Cancel</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: ink }]}>Budget Setup</Text>
        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: Colors.accent }]} onPress={() => router.back()}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.section, { backgroundColor: isDark ? '#1A1A1A' : '#FFF' }]}>
          <Text style={[styles.sectionLabel, { color: Colors.muted }]}>BUDGET PERIOD</Text>
          <View style={styles.periodRow}>
            {['Weekly', 'Monthly', 'Custom'].map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.periodChip, p === 'Monthly' && { backgroundColor: Colors.accent }]}
              >
                <Text style={[styles.periodText, p === 'Monthly' ? { color: '#FFF' } : { color: Colors.muted }]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: isDark ? '#1A1A1A' : '#FFF' }]}>
          <Text style={[styles.sectionLabel, { color: Colors.muted }]}>MONTHLY LIMIT</Text>
          <View style={styles.limitRow}>
            <Text style={[styles.dollarSign, { color: Colors.accent }]}>$</Text>
            <TextInput
              style={[styles.limitInput, { color: ink }]}
              value={monthlyLimit}
              onChangeText={setMonthlyLimit}
              keyboardType="decimal-pad"
              selectTextOnFocus
            />
          </View>
          <Text style={[styles.limitHint, { color: Colors.muted }]}>
            ~${(parseFloat(monthlyLimit || '0') / 30).toFixed(0)}/day
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: isDark ? '#1A1A1A' : '#FFF' }]}>
          <Text style={[styles.sectionLabel, { color: Colors.muted }]}>CATEGORY LIMITS</Text>
          {CATEGORY_LIST.filter((c) => c.key !== 'income' && c.key !== 'other').map((cat) => (
            <View key={cat.key} style={styles.catRow}>
              <View style={[styles.catTile, { backgroundColor: cat.tint }]}>
                <Text style={{ fontSize: 16 }}>{cat.emoji}</Text>
              </View>
              <Text style={[styles.catName, { color: ink }]}>{cat.label}</Text>
              <View style={styles.catInputWrapper}>
                <Text style={[styles.dollarSmall, { color: Colors.muted }]}>$</Text>
                <TextInput
                  style={[styles.catInput, { color: ink, backgroundColor: isDark ? '#252525' : '#F5F2EC' }]}
                  value={catBudgets[cat.key] ?? ''}
                  onChangeText={(v) => setCatBudgets((prev) => ({ ...prev, [cat.key]: v }))}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={Colors.muted}
                />
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.section, { backgroundColor: isDark ? '#1A1A1A' : '#FFF' }]}>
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
              <Switch
                value={true}
                trackColor={{ false: '#CCC', true: Colors.accentLight }}
                thumbColor={Colors.accent}
              />
            </View>
          ))}
        </View>

        <View style={[styles.section, { backgroundColor: isDark ? '#1A1A1A' : '#FFF' }]}>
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
  saveBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20 },
  saveText: { color: '#FFF', fontSize: 14, fontFamily: 'InterSemiBold' },
  content: { padding: 16 },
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
  periodRow: { flexDirection: 'row', gap: 8 },
  periodChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#F0EDE7',
  },
  periodText: { fontSize: 13, fontFamily: 'InterMedium' },
  limitRow: { flexDirection: 'row', alignItems: 'center' },
  dollarSign: { fontSize: 32, fontFamily: 'InterBold', marginRight: 4 },
  limitInput: {
    fontSize: 48,
    fontFamily: 'InterBold',
    letterSpacing: -1,
    flex: 1,
  },
  limitHint: { fontSize: 13, fontFamily: 'Inter', marginTop: 4 },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  catTile: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: { flex: 1, fontSize: 14, fontFamily: 'InterMedium' },
  catInputWrapper: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  dollarSmall: { fontSize: 14, fontFamily: 'Inter' },
  catInput: {
    width: 70,
    padding: 6,
    borderRadius: 8,
    fontSize: 14,
    fontFamily: 'JetBrainsMonoMedium',
    textAlign: 'right',
  },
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
