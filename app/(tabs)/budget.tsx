import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Switch,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Colors } from '@/constants/colors';
import { CATEGORIES, EXPENSE_CATEGORY_KEYS, type CategoryKey } from '@/constants/categories';
import { useAppStore } from '@/store';
import { useThemeColors } from '@/constants/theme';
import { fmt } from '@/components/primitives';
import { Slider } from '@/components/primitives/Slider';
import { CategoryBadge } from '@/components/CategoryBadge';
import { useCurrentBudget, useSaveBudget } from '@/hooks/useBudget';
import { useWalletContext } from '@/hooks/use-wallets';
import { MembersSection } from '@/components/MembersSection';
import { useTenant } from '@/hooks/use-me';
import { useGmailStatus } from '@/hooks/use-gmail-status';
import { useUnlinkGmail } from '@/hooks/use-unlink-gmail';
import { useUpdateLanguage } from '@/hooks/use-language';
import { useTranslation, useMonthName, useCategoryLabel, SUPPORTED_LANGUAGES, LANGUAGE_LABELS } from '@/lib/i18n';
import { queryClient } from '@/lib/query-client';
import { budgetKeys } from '@/lib/query-keys';
import type { Budget } from '@/types';

const CATEGORY_STEP = 25;
const DAYS_IN_MONTH = 30;

const EXPENSE_CATEGORIES = EXPENSE_CATEGORY_KEYS.map((k) => CATEGORIES[k]);

const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value));

/**
 * Confirms a destructive action. Native uses `Alert.alert`; web (where
 * `Alert` is a no-op) falls through to `window.confirm`. Mirrors the
 * account-menu sign-out confirmation pattern.
 */
function confirmDestructive(
  message: string,
  confirmLabel: string,
  cancelLabel: string,
  onConfirm: () => void,
) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(message)) onConfirm();
    return;
  }
  Alert.alert(
    message,
    undefined,
    [
      { text: cancelLabel, style: 'cancel' },
      { text: confirmLabel, style: 'destructive', onPress: onConfirm },
    ],
    { cancelable: true },
  );
}

function LockIcon({ locked, color }: { locked: boolean; color: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Rect x={4} y={11} width={16} height={10} rx={2} />
      {locked ? <Path d="M8 11V7a4 4 0 0 1 8 0v4" /> : <Path d="M8 11V7a4 4 0 0 1 7.5-1.5" />}
    </Svg>
  );
}

function CheckIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M20 6 9 17l-5-5" />
    </Svg>
  );
}

export default function BudgetScreen() {
  const isDark = useAppStore((s) => s.isDark);
  const signOut = useAppStore((s) => s.signOut);
  const user = useTenant().data ?? null;
  const c = useThemeColors(isDark);

  const { t, language } = useTranslation();
  const monthName = useMonthName();
  const categoryLabel = useCategoryLabel();
  const updateLanguage = useUpdateLanguage();

  const { data: budget } = useCurrentBudget();
  const save = useSaveBudget();
  // Member context: every control is read-only; budget numbers may be masked.
  const { isReadOnly, budgetHidden } = useWalletContext();

  // Email-sync connection (owner-only). The status is the data owner's account;
  // members never see this section (gated by !isReadOnly below).
  const gmailStatus = useGmailStatus().data ?? null;
  const unlinkGmail = useUnlinkGmail();
  const handleDisconnectEmail = () => {
    confirmDestructive(
      t('plan.disconnectConfirm'),
      t('plan.disconnect'),
      t('common.cancel'),
      () => unlinkGmail.mutate(),
    );
  };

  // The manually-entered total is the cap; it is the max for every category
  // slider (min 0). `totalInput` mirrors the text field while editing.
  const [total, setTotal] = useState<number>(budget?.totalBudget ?? 0);
  const [totalInput, setTotalInput] = useState<string>(String(budget?.totalBudget ?? ''));
  const [catBudgets, setCatBudgets] = useState<Record<string, number>>(
    () => Object.fromEntries((budget?.categories ?? []).map((bc) => [bc.category, bc.budget ?? 0])),
  );
  // When locked, the total field and every category slider are read-only.
  const [locked, setLocked] = useState<boolean>(budget?.locked ?? false);

  // Once the user touches a control we own local state and stop re-hydrating
  // from the server (autosave keeps the cache in sync from here on).
  const dirtyRef = useRef(false);

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const ink = isDark ? Colors.inkDark : Colors.ink;
  const sectionBg = isDark ? '#1A1A1A' : '#FFF';

  const totalSpent = budget?.totalSpent ?? 0;
  const remaining = total - totalSpent;
  const now = new Date();
  const monthLabel = monthName(now.getMonth());

  // Sum of category limits and what is still free to allocate. Each category
  // slider is bounded by its own headroom (total − the other categories) so the
  // combined allocation can never exceed the total budget.
  const allocated = EXPENSE_CATEGORIES.reduce((sum, c) => sum + (catBudgets[c.key] ?? 0), 0);
  const unallocated = Math.max(0, total - allocated);
  const headroomFor = (key: string) => Math.max(0, total - (allocated - (catBudgets[key] ?? 0)));

  // Guests (read-only members) see only the categories the owner actually
  // budgeted — the server lists exactly those in `budget.categories`. The owner
  // keeps the full catalog so they can give any category a budget.
  const visibleCategories = isReadOnly
    ? EXPENSE_CATEGORIES.filter((c) => budget?.categories.some((bc) => bc.category === c.key))
    : EXPENSE_CATEGORIES;

  // Load all editable controls from a budget snapshot.
  const hydrateFrom = useCallback((b: Budget) => {
    setTotal(b.totalBudget ?? 0);
    setTotalInput(String(b.totalBudget ?? ''));
    setCatBudgets(Object.fromEntries(b.categories.map((bc) => [bc.category, bc.budget ?? 0])));
    setLocked(b.locked);
  }, []);

  // Hydrate controls from the fetched budget — but never clobber in-progress edits.
  useEffect(() => {
    if (!budget || dirtyRef.current) return;
    hydrateFrom(budget);
  }, [budget, hydrateFrom]);

  // Explicit pull-to-refresh: refetch the screen's queries and re-sync the
  // editable controls to the server, overriding the in-edit guard (the user
  // asked for fresh data, so the draft is intentionally reset).
  const [refreshing, setRefreshing] = useState(false);
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await queryClient.refetchQueries({ type: 'active' });
      dirtyRef.current = false;
      const fresh = queryClient.getQueryData<Budget>(budgetKeys.current());
      if (fresh) hydrateFrom(fresh);
    } finally {
      setRefreshing(false);
    }
  }, [hydrateFrom]);

  // Persist the current draft. Called on each committed change (instant autosave).
  const persist = useCallback(
    (limit: number, cats: Record<string, number>, lockedFlag: boolean) => {
      const categories = EXPENSE_CATEGORIES.map((c) => ({
        category: c.key as CategoryKey,
        budget: Math.round(clamp(cats[c.key] ?? 0, limit)),
      })).filter((c) => c.budget > 0);

      save.mutate({
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        limitAmount: Math.round(limit),
        locked: lockedFlag,
        categories,
      });
    },
    // `now` is stable within a screen session; save.mutate is stable.
    [save], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Commit the manually-entered total: clamp categories down to the new cap and save.
  const commitTotal = () => {
    if (locked) return;
    const parsed = Math.max(0, Math.round(Number(totalInput) || 0));
    dirtyRef.current = true;
    setTotal(parsed);
    setTotalInput(String(parsed));
    const clamped = Object.fromEntries(
      Object.entries(catBudgets).map(([k, v]) => [k, clamp(v, parsed)]),
    );
    setCatBudgets(clamped);
    persist(parsed, clamped, locked);
  };

  const commitCat = (key: string, value: number) => {
    if (locked) return;
    dirtyRef.current = true;
    // Clamp to the headroom so the combined allocation never exceeds the total.
    const next = { ...catBudgets, [key]: clamp(value, headroomFor(key)) };
    setCatBudgets(next);
    persist(total, next, locked);
  };

  // Lock/unlock persists immediately so the setting survives reloads and devices.
  const toggleLock = (next: boolean) => {
    dirtyRef.current = true;
    setLocked(next);
    persist(total, catBudgets, next);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['bottom']}>
      <View style={styles.navBar}>
        {/* No back button: Plan is a top-level tab — return via the tab bar. */}
        <Text style={[styles.navTitle, { color: ink }]}>{t('plan.title')}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={c.accent}
            colors={[c.accent]}
            progressBackgroundColor={c.card}
            title={refreshing ? t('common.refreshing') : t('common.pullToRefresh')}
            titleColor={c.dim}
          />
        }
      >
        <View style={styles.inner}>
          {budget?.isCarriedForward && (
            <View style={[styles.banner, { backgroundColor: isDark ? '#23211B' : '#F4EEDF' }]}>
              <Text style={[styles.bannerText, { color: ink }]}>
                {t('plan.carriedOver', { month: monthLabel })}
              </Text>
            </View>
          )}

          {save.isError && (
            <View style={[styles.banner, { backgroundColor: isDark ? '#3A2222' : '#F6E2E2' }]}>
              <Text style={[styles.bannerText, { color: Colors.neg }]}>
                {t('plan.saveError')}
              </Text>
            </View>
          )}

          <View style={[styles.section, { backgroundColor: sectionBg }]}>
            <Text style={[styles.sectionLabel, { color: Colors.muted }]}>{t('plan.totalBudget')}</Text>
            <View style={styles.limitRow}>
              <Text style={[styles.dollarSign, { color: Colors.accent }]}>$</Text>
              {budgetHidden ? (
                <Text style={[styles.limitValue, { color: ink }]}>•••</Text>
              ) : (
              <TextInput
                value={totalInput}
                editable={!locked && !isReadOnly}
                // Mark dirty on first keystroke so a background budget refetch
                // can't hydrate over what the user is typing.
                onChangeText={(text) => {
                  dirtyRef.current = true;
                  setTotalInput(text);
                }}
                // onBlur fires on web and native; onEndEditing does not on web,
                // so a typed value would never commit there. onSubmitEditing
                // handles the on-screen keyboard "done"/enter.
                onBlur={commitTotal}
                onSubmitEditing={commitTotal}
                keyboardType="number-pad"
                returnKeyType="done"
                placeholder="0"
                placeholderTextColor={Colors.muted}
                style={[styles.limitValue, { color: ink }, locked && styles.lockedValue]}
                maxLength={9}
              />
              )}
              {!isReadOnly && (
              <View style={styles.lockControl}>
                <LockIcon locked={locked} color={locked ? Colors.accent : Colors.muted} />
                <Switch
                  value={locked}
                  onValueChange={toggleLock}
                  trackColor={{ false: '#CCC', true: Colors.accentLight }}
                  thumbColor={Colors.accent}
                  accessibilityLabel={locked ? t('plan.unlockBudget') : t('plan.lockBudget')}
                />
              </View>
              )}
            </View>
            <View style={styles.limitMeta}>
              {!budgetHidden && (
                <Text style={[styles.limitHint, { color: Colors.muted }]}>
                  {t('plan.perDayHint', { amount: (total / DAYS_IN_MONTH).toFixed(0) })}
                </Text>
              )}
              <Text style={[styles.limitHint, { color: !budgetHidden && remaining < 0 ? Colors.neg : Colors.muted }]}>
                {budgetHidden
                  ? t('plan.spentOnly', { spent: fmt(totalSpent, { cents: false }) })
                  : t('plan.spentSummary', { spent: fmt(totalSpent, { cents: false }), remaining: fmt(remaining, { cents: false }) })}
              </Text>
            </View>
            {budgetHidden && (
              <View style={styles.maskedRow}>
                <View style={[styles.maskedBarTrack, styles.maskedBarFlex, { backgroundColor: isDark ? 'rgba(245,241,232,0.12)' : '#E5DDD0' }]}>
                  <View style={[styles.maskedBarFill, { backgroundColor: Colors.accent, width: `${Math.min(100, budget?.progressPercent ?? 0)}%` }]} />
                </View>
                <Text style={[styles.maskedPercent, { color: (budget?.progressPercent ?? 0) > 100 ? Colors.neg : Colors.muted }]}>
                  {Math.round(budget?.progressPercent ?? 0)}%
                </Text>
              </View>
            )}
            <Text style={[styles.helpText, { color: Colors.muted }]}>
              {isReadOnly ? t('plan.memberReadOnly') : t('plan.totalHelp')}
            </Text>
          </View>

          <View style={[styles.section, { backgroundColor: sectionBg }]}>
            <View style={styles.catSectionHead}>
              <Text style={[styles.sectionLabel, { color: Colors.muted, marginBottom: 0 }]}>{t('plan.categoryLimits')}</Text>
              {total > 0 && !budgetHidden && (
                <Text style={[styles.allocHint, { color: unallocated > 0 ? Colors.muted : Colors.accent }]}>
                  {t('plan.allocHint', {
                    allocated: fmt(allocated, { cents: false }),
                    total: fmt(total, { cents: false }),
                    unallocated: fmt(unallocated, { cents: false }),
                  })}
                </Text>
              )}
            </View>
            {visibleCategories.map((cat) => {
              // Max for this slider is its headroom: the total minus what every
              // other category already takes, so the sum can't exceed the total.
              const catMax = headroomFor(cat.key);
              const value = clamp(catBudgets[cat.key] ?? 0, catMax);
              const serverCat = budget?.categories.find((bc) => bc.category === cat.key);
              return (
                <View key={cat.key} style={styles.catRow}>
                  <View style={styles.catHeader}>
                    <CategoryBadge category={cat.key} size={36} radius={10} />
                    <Text style={[styles.catName, { color: ink }]}>{categoryLabel(cat.key)}</Text>
                    <Text style={[styles.catValue, { color: ink }]}>
                      {budgetHidden ? '•••' : fmt(value, { cents: false })}
                    </Text>
                  </View>
                  {budgetHidden ? (
                    <View style={styles.maskedRow}>
                      <View style={[styles.maskedBarTrack, styles.maskedBarFlex, { backgroundColor: isDark ? 'rgba(245,241,232,0.12)' : '#E5DDD0' }]}>
                        <View style={[styles.maskedBarFill, { backgroundColor: cat.color, width: `${Math.min(100, serverCat?.progressPercent ?? 0)}%` }]} />
                      </View>
                      <Text style={[styles.maskedPercent, { color: (serverCat?.progressPercent ?? 0) > 100 ? Colors.neg : Colors.muted }]}>
                        {Math.round(serverCat?.progressPercent ?? 0)}%
                      </Text>
                    </View>
                  ) : (
                  <Slider
                    value={value}
                    min={0}
                    max={catMax}
                    step={CATEGORY_STEP}
                    disabled={total <= 0 || locked || isReadOnly}
                    onChange={(v) => setCatBudgets((prev) => ({ ...prev, [cat.key]: v }))}
                    onSlidingComplete={(v) => commitCat(cat.key, v)}
                    fillColor={cat.color}
                    thumbColor={cat.color}
                    trackColor={isDark ? 'rgba(245,241,232,0.12)' : '#E5DDD0'}
                  />
                  )}
                </View>
              );
            })}
            {total <= 0 && !isReadOnly && (
              <Text style={[styles.helpText, { color: Colors.muted }]}>
                {t('plan.setTotalFirst')}
              </Text>
            )}
            {isReadOnly && visibleCategories.length === 0 && (
              <Text style={[styles.helpText, { color: Colors.muted }]}>
                {t('plan.noCategoryBudgets')}
              </Text>
            )}
          </View>

          {!isReadOnly && <MembersSection isDark={isDark} sectionBg={sectionBg} ink={ink} />}

          {!isReadOnly && <View style={[styles.section, { backgroundColor: sectionBg }]}>
            <Text style={[styles.sectionLabel, { color: Colors.muted }]}>{t('plan.alerts')}</Text>
            {[
              { label: t('plan.alertOverBudget'), sub: t('plan.alertOverBudgetSub') },
              { label: t('plan.alertLargeTx'), sub: t('plan.alertLargeTxSub') },
              { label: t('plan.alertLowBalance'), sub: t('plan.alertLowBalanceSub') },
              { label: t('plan.alertWeekly'), sub: t('plan.alertWeeklySub') },
            ].map((item) => (
              <View key={item.label} style={styles.toggleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.toggleLabel, { color: ink }]}>{item.label}</Text>
                  <Text style={[styles.toggleSub, { color: Colors.muted }]}>{item.sub}</Text>
                </View>
                <Switch value trackColor={{ false: '#CCC', true: Colors.accentLight }} thumbColor={Colors.accent} />
              </View>
            ))}
          </View>}

          {/* Language is a personal preference — editable for members too, not
              gated by isReadOnly like the wallet's budget controls. */}
          <View style={[styles.section, { backgroundColor: sectionBg }]}>
            <Text style={[styles.sectionLabel, { color: Colors.muted }]}>{t('plan.language')}</Text>
            {SUPPORTED_LANGUAGES.map((lang) => {
              const active = language === lang;
              return (
                <TouchableOpacity
                  key={lang}
                  style={styles.langRow}
                  onPress={() => { if (!active) updateLanguage.mutate(lang); }}
                  disabled={active || updateLanguage.isPending}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.langLabel, { color: ink }]}>{LANGUAGE_LABELS[lang].nativeLabel}</Text>
                  {active && <CheckIcon color={Colors.accent} />}
                </TouchableOpacity>
              );
            })}
            <Text style={[styles.helpText, { color: Colors.muted }]}>{t('plan.languageHelp')}</Text>
          </View>

          {/* Email sync — owner-only, shown once an account is actively linked.
              Lets the user sever the connection so the backend stops reading
              their email. Members never see this (their data owner's account). */}
          {!isReadOnly && gmailStatus?.isActive && (
            <View style={[styles.section, { backgroundColor: sectionBg }]}>
              <Text style={[styles.sectionLabel, { color: Colors.muted }]}>{t('plan.emailSync')}</Text>
              <View style={styles.accountRow}>
                <Text style={[styles.accountLabel, { color: Colors.muted }]}>{t('plan.connectedEmail')}</Text>
                <Text style={[styles.accountValue, { color: ink }]} numberOfLines={1}>{gmailStatus.email}</Text>
              </View>
              <Text style={[styles.helpText, { color: Colors.muted, marginTop: 0, marginBottom: 12 }]}>
                {t('plan.emailSyncHelp')}
              </Text>
              <TouchableOpacity
                style={[styles.signOutBtn, { borderColor: c.hair }]}
                onPress={handleDisconnectEmail}
                disabled={unlinkGmail.isPending}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={t('plan.disconnect')}
              >
                {unlinkGmail.isPending ? (
                  <ActivityIndicator color={Colors.neg} />
                ) : (
                  <Text style={[styles.signOutText, { color: Colors.neg }]}>{t('plan.disconnect')}</Text>
                )}
              </TouchableOpacity>
              {unlinkGmail.isError && (
                <Text style={[styles.helpText, { color: Colors.neg }]}>{t('plan.disconnectError')}</Text>
              )}
            </View>
          )}

          <View style={[styles.section, { backgroundColor: sectionBg }]}>
            <Text style={[styles.sectionLabel, { color: Colors.muted }]}>{t('plan.account')}</Text>
            {user?.email && (
              <View style={styles.accountRow}>
                <Text style={[styles.accountLabel, { color: Colors.muted }]}>{t('plan.signedInAs')}</Text>
                <Text style={[styles.accountValue, { color: ink }]}>{user.email}</Text>
              </View>
            )}
            <TouchableOpacity
              style={[styles.signOutBtn, { borderColor: c.hair }]}
              onPress={() => { void signOut(); }}
              activeOpacity={0.7}
            >
              <Text style={[styles.signOutText, { color: ink }]}>{t('plan.signOut')}</Text>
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
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(139,111,71,0.15)',
  },
  navTitle: { fontSize: 16, fontFamily: 'InterSemiBold' },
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
  catSectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 12,
  },
  allocHint: { fontSize: 12, fontFamily: 'InterMedium' },
  limitRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dollarSign: { fontSize: 28, fontFamily: 'InterBold', marginRight: 4 },
  // minWidth:0 lets the flex input shrink on web so the lock control isn't
  // pushed off the row (otherwise the <input>'s intrinsic min-width overflows).
  limitValue: { fontSize: 44, fontFamily: 'InterBold', letterSpacing: -1, flex: 1, minWidth: 0, padding: 0 },
  lockedValue: { opacity: 0.55 },
  lockControl: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 8, flexShrink: 0 },
  limitMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  limitHint: { fontSize: 13, fontFamily: 'Inter' },
  maskedBarTrack: { height: 6, borderRadius: 3, overflow: 'hidden', marginTop: 6 },
  maskedBarFill: { height: '100%', borderRadius: 3 },
  maskedRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  // Inside maskedRow the track takes the remaining width; the row owns the top margin.
  maskedBarFlex: { flex: 1, marginTop: 0 },
  maskedPercent: { fontSize: 12, fontFamily: 'JetBrainsMonoMedium', minWidth: 38, textAlign: 'right' },
  catRow: {
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  catHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 2 },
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
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  langLabel: { fontSize: 15, fontFamily: 'InterMedium' },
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
