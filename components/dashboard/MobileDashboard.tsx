import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RefreshableScrollView } from '@/components/AppRefreshControl';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { CATEGORIES, type CategoryKey } from '@/constants/categories';
import { useThemeColors } from '@/constants/theme';
import { fmt } from '@/components/primitives';
import { DonutChart } from '@/components/charts/DonutChart';
import TransactionItem from '@/components/TransactionItem';
import { LinkGmailCard } from '@/components/LinkGmailCard';
import { WalletSwitcher } from '@/components/WalletSwitcher';
import { useWalletContext } from '@/hooks/use-wallets';
import { PeriodPicker } from '@/components/dashboard/PeriodPicker';
import { HeaderMenu } from '@/components/dashboard/HeaderMenu';
import { useDashboardData, type CategorySpend } from '@/hooks/use-dashboard-data';
import { describePeriod, utcYesterdayDate } from '@/lib/period';
import { useTranslation, useCategoryLabel } from '@/lib/i18n';
import { useIsAdmin, useMe } from '@/hooks/use-me';
import type { Transaction } from '@/types';
import type { AnalysisSuggestion, TransactionAnalysis } from '@/types/analysis.types';
import { useLatestAnalysis } from '@/hooks/use-latest-analysis';
import { useAnalysisRunner } from '@/hooks/use-analysis-runner';
import { useMonthlyAnalysisRunner } from '@/hooks/use-monthly-analysis-runner';
import { useLatestMonthlyAnalysis } from '@/hooks/use-latest-monthly-analysis';
import { RefreshIcon } from '@/components/icons/RefreshIcon';
import { InfoIcon } from '@/components/icons';
import { InfoSheet, type InfoFooter } from '@/components/InfoSheet';
import { useDashboardStatExplanations, type DashboardStatKey } from '@/constants/dashboard-stat-explanations';

const RECENT_LIMIT = 4;

/** Amber for the "near" spending-pace band (theme has only pos/neg). */
const PACE_AMBER = '#D99A00';

const URGENCY_ICON: Record<AnalysisSuggestion['urgency'], string> = {
  urgent: '🚨',
  warn: '⚠️',
  info: '💡',
};

const URGENCY_RANK: Record<AnalysisSuggestion['urgency'], number> = {
  urgent: 0,
  warn: 1,
  info: 2,
};

function topSuggestion(analysis: TransactionAnalysis): AnalysisSuggestion | null {
  if (!analysis.suggestions.length) return null;
  return [...analysis.suggestions].sort(
    (a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency]
  )[0];
}

interface MobileDashboardProps {
  /**
   * When rendered inside the responsive web shell the surrounding ScrollView
   * already provides the safe-area padding, so the inner SafeAreaView would
   * just add an extra gap at the top. Set false in that case.
   */
  withSafeArea?: boolean;
}

export function MobileDashboard({ withSafeArea = true }: MobileDashboardProps) {
  const data = useDashboardData();
  const c = useThemeColors(data.isDark);
  const recent = data.transactions.slice(0, RECENT_LIMIT);
  const { isReadOnly } = useWalletContext();

  const content = (
    <RefreshableScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <Header data={data} />
      {!isReadOnly && <LinkGmailCard isDark={data.isDark} />}
      <BalanceCard data={data} />
      <BudgetHero data={data} />
      <AiNote isDark={data.isDark} />
      <CategoriesDonut
        isDark={data.isDark}
        categories={data.categoryBreakdown}
        periodLabel={describePeriod(data.period)}
      />
      <TipsList isDark={data.isDark} />
      <RecentTransactionsList isDark={data.isDark} transactions={recent} />
      <View style={{ height: 32 }} />
    </RefreshableScrollView>
  );

  if (!withSafeArea) {
    return <View style={{ flex: 1, backgroundColor: c.bg }}>{content}</View>;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top']}>
      {content}
    </SafeAreaView>
  );
}

interface ThemeProps {
  isDark: boolean;
}

interface HeaderProps {
  data: ReturnType<typeof useDashboardData>;
}

function Header({ data }: HeaderProps) {
  const c = useThemeColors(data.isDark);
  const { t } = useTranslation();
  const displayName = useMe().data?.displayName ?? '';
  const [menuVisible, setMenuVisible] = useState(false);
  const firstName = displayName.trim().split(/\s+/)[0] ?? '';
  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || '·';
  const hour = new Date().getHours();
  const timeGreeting =
    hour < 12 ? t('dashboard.greetingMorning')
    : hour < 18 ? t('dashboard.greetingAfternoon')
    : t('dashboard.greetingEvening');
  const greeting = firstName
    ? t('dashboard.greetingNamed', { greeting: timeGreeting, name: firstName.toUpperCase() })
    : timeGreeting;
  return (
    <View style={styles.headerColumn}>
      <WalletSwitcher isDark={data.isDark} />
      <View style={styles.header}>
        <View style={{ flexShrink: 1 }}>
          <Text style={[styles.headerSub, { color: c.dim }]}>{greeting}</Text>
          {/* The period's long label IS the picker trigger (tap to change). */}
          <PeriodPicker
            variant="inline"
            isDark={data.isDark}
            period={data.period}
            onChange={data.setPeriod}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('dashboard.openAccountMenu')}
          onPress={() => setMenuVisible(true)}
          style={({ pressed }) => [
            styles.avatar,
            { backgroundColor: c.accent, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Text style={styles.avatarText}>{initials}</Text>
        </Pressable>
      </View>
      <HeaderMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        isDark={data.isDark}
      />
    </View>
  );
}

interface DashboardCardProps {
  data: ReturnType<typeof useDashboardData>;
}

function BalanceCard({ data }: DashboardCardProps) {
  const c = useThemeColors(data.isDark);
  const { t } = useTranslation();
  const balance = data.balance;
  const net = data.remaining;
  const credits = balance?.credits ?? 0;
  const debits = balance?.debits ?? 0;

  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.hair }]}>
      <View style={styles.heroTop}>
        <Text style={[styles.label, { color: c.dim }]}>{t('dashboard.balance')} · {describePeriod(data.period)}</Text>
        <Text style={[styles.daysLeft, { color: c.dim, fontFamily: 'JetBrainsMono' }]}>
          {balance?.count ?? 0} {t('common.tx')}
        </Text>
      </View>
      <View style={styles.heroAmountRow}>
        <Text style={[styles.heroAmount, { color: net >= 0 ? c.ink : c.neg }]} numberOfLines={1} adjustsFontSizeToFit>
          {fmt(net, { cents: false })}
        </Text>
      </View>
      <View style={styles.balanceSplit}>
        <View>
          <Text style={[styles.statLabel, { color: c.dim }]}>{t('dashboard.income')}</Text>
          <Text style={[styles.statValue, { color: c.ink, fontFamily: 'JetBrainsMonoMedium' }]}>
            {fmt(credits, { cents: false })}
          </Text>
        </View>
        <View>
          <Text style={[styles.statLabel, { color: c.dim }]}>{t('dashboard.expenses')}</Text>
          <Text style={[styles.statValue, { color: c.neg, fontFamily: 'JetBrainsMonoMedium' }]}>
            {fmt(debits, { cents: false })}
          </Text>
        </View>
      </View>
    </View>
  );
}

function BudgetHero({ data }: DashboardCardProps) {
  const c = useThemeColors(data.isDark);
  const { t } = useTranslation();
  const statExplanations = useDashboardStatExplanations();
  const stackedBg = data.isDark ? 'rgba(245,241,232,0.06)' : '#EEE8DF';
  // Colour the daily average by how the projected month-end spend tracks the
  // budget: green under, amber slightly over, red well over, neutral if no budget.
  const paceColor =
    data.paceStatus === 'under' ? c.pos
    : data.paceStatus === 'near' ? PACE_AMBER
    : data.paceStatus === 'over' ? c.neg
    : c.ink;
  const stats: { key: DashboardStatKey; label: string; value: string; color: string }[] = [
    { key: 'projected', label: t('dashboard.projected'), value: fmt(data.projectedExpenses, { cents: false }), color: c.ink },
    { key: 'dailyAvg', label: t('dashboard.dailyAvgShort'), value: fmt(data.dailyAvg, { cents: false }), color: paceColor },
    { key: 'fixed', label: t('dashboard.fixed'), value: fmt(data.fixedExpenses, { cents: false }), color: c.ink },
  ];
  const [statInfo, setStatInfo] = useState<DashboardStatKey | null>(null);

  // The Daily-avg explanation ends with forward-looking guidance: how much the
  // user can still spend this month (and per remaining day), with the fixed-bill
  // reserve explained. Omitted when there's no budget; "used up" when nothing left.
  const dailyAvgFooter: InfoFooter | undefined = (() => {
    const remaining = data.safeToSpendRemaining;
    if (remaining == null) return undefined; // no budget
    if (remaining <= 0) {
      return { lead: t('dashboard.usedUpDiscretionary') };
    }
    const perDay = fmt(data.safeToSpendPerDay ?? 0, { cents: false });
    const reserve =
      data.reservedForFixed && data.reservedForFixed > 0
        ? t('dashboard.safeToSpendReserve', { amount: fmt(data.reservedForFixed, { cents: false }) })
        : '';
    return {
      lead: t('dashboard.safeToSpendLead'),
      value: `${perDay}${t('common.perDay')}`,
      valueColor: c.pos,
      rest: t('dashboard.safeToSpendRest', { reserve }),
    };
  })();
  // The Fixed explanation ends with how much of the fixed bills is still pending
  // to pay this month (reservedForFixed). Omitted while the value is loading.
  const fixedFooter: InfoFooter | undefined = (() => {
    const pending = data.reservedForFixed;
    if (pending == null) return undefined;
    if (pending <= 0) return { lead: t('dashboard.paidAllFixed') };
    return {
      lead: t('dashboard.stillDueLead'),
      value: fmt(pending, { cents: false }),
      valueColor: c.accent,
      rest: t('dashboard.stillDueRest'),
    };
  })();

  const statContent = (() => {
    if (!statInfo) return null;
    const base = statExplanations[statInfo];
    if (statInfo === 'dailyAvg' && dailyAvgFooter) return { ...base, footer: dailyAvgFooter };
    if (statInfo === 'fixed' && fixedFooter) return { ...base, footer: fixedFooter };
    return base;
  })();

  return (
    <>
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.hair }]}>
      <View style={styles.heroTop}>
        <Text style={[styles.label, { color: c.dim }]}>{t('dashboard.spentThisPeriod')}</Text>
        <View style={styles.heroTopRight}>
          <Text style={[styles.daysLeft, { color: c.dim, fontFamily: 'JetBrainsMono' }]}>
            {t('dashboard.daysLeft', { count: data.daysLeft })}
          </Text>
          {data.paceVariancePct != null && (
            <Text style={[styles.variance, { color: paceColor }]}>
              {data.paceVariancePct > 0 ? '+' : ''}{data.paceVariancePct}%
            </Text>
          )}
        </View>
      </View>
      <View style={styles.heroAmountRow}>
        <Text style={[styles.heroAmount, { color: c.ink }]} numberOfLines={1} adjustsFontSizeToFit>
          {fmt(data.totalSpent, { cents: false })}
        </Text>
        <Text style={[styles.heroLimit, { color: c.dim }]}>
          / {data.budgetHidden ? '•••' : fmt(data.budgetLimit, { cents: false })}
        </Text>
      </View>
      <View style={[styles.stackedBar, { backgroundColor: stackedBg }]}>
        {data.topCategories.map((category) => (
          <View
            key={category.category}
            style={{
              // With a hidden budget the limit is unknown client-side; scale the
              // stacked segments by the server-sent overall fill instead.
              width: `${data.budgetHidden
                ? (data.totalSpent > 0 ? (category.spent / data.totalSpent) * data.pct : 0)
                : (category.spent / data.budgetLimit) * 100}%` as any,
              backgroundColor: CATEGORIES[category.category as CategoryKey]?.color ?? '#888',
              height: '100%',
            }}
          />
        ))}
      </View>
      <View style={styles.statsRow}>
        {stats.map((stat) => (
          <Pressable
            key={stat.label}
            onPress={() => setStatInfo(stat.key)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('dashboard.whatIs', { label: stat.label })}
          >
            <View style={styles.statLabelRow}>
              <Text style={[styles.statLabel, { color: c.dim }]}>{stat.label}</Text>
              <InfoIcon color={c.dim} size={11} />
            </View>
            <Text style={[styles.statValue, { color: stat.color, fontFamily: 'JetBrainsMonoMedium' }]}>
              {stat.value}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>

      <InfoSheet
        content={statContent}
        isDark={data.isDark}
        onClose={() => setStatInfo(null)}
      />
    </>
  );
}

function AiNote({ isDark }: ThemeProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const latest = useLatestMonthlyAnalysis();
  const { isReadOnly } = useWalletContext();
  const isAdmin = useIsAdmin() && !isReadOnly;
  const runner = useMonthlyAnalysisRunner();
  const [notice, setNotice] = useState<string | null>(null);

  const handleRefresh = async () => {
    setNotice(null);
    const current =
      latest.status === 'ready' || latest.status === 'failed' ? latest.analysis : null;
    const res = await runner.run({
      year: current?.year,
      month: current?.month,
      prevGeneratedAt: current?.generatedAt,
    });
    if (res.outcome === 'ready' || res.outcome === 'failed') {
      await latest.reload();
    } else if (res.outcome === 'timeout') {
      setNotice(t('dashboard.noteStillGenerating'));
    } else if (res.outcome === 'forbidden') {
      setNotice(t('dashboard.noteNoPermission'));
    } else if (res.outcome === 'error') {
      setNotice(res.message ?? t('dashboard.noteCouldNotGenerate'));
    }
  };

  let body: React.ReactNode;
  if (latest.status === 'loading') {
    body = <Text style={[styles.aiBody, { color: c.dim }]}>{t('dashboard.noteLoading')}</Text>;
  } else if (latest.status === 'empty') {
    body = (
      <Text style={[styles.aiBody, { color: c.dim }]}>
        {t('dashboard.noteEmpty')}
      </Text>
    );
  } else if (latest.status === 'failed') {
    body = (
      <Text style={[styles.aiBody, { color: c.dim }]} numberOfLines={3}>
        {t('dashboard.noteFailed', { reason: latest.analysis.failureReason ? ` (${latest.analysis.failureReason})` : '' })}
      </Text>
    );
  } else if (latest.status === 'error') {
    body = (
      <Text style={[styles.aiBody, { color: c.dim }]} numberOfLines={2}>
        {t('dashboard.noteError', { error: latest.error })}
      </Text>
    );
  } else {
    body = <Text style={[styles.aiBody, { color: c.ink }]}>{latest.analysis.note}</Text>;
  }

  return (
    <View style={[styles.aiCard, { backgroundColor: c.aiBg, borderColor: c.aiBorder }]}>
      <View style={[styles.aiHeader, { justifyContent: 'space-between' }]}>
        <View style={styles.aiHeaderLeft}>
          <View style={[styles.aiDot, { backgroundColor: c.accent }]}>
            <Text style={{ color: '#FFF', fontSize: 10 }}>✦</Text>
          </View>
          <Text style={[styles.aiLabel, { color: c.accent }]}>{t('dashboard.monthlyNoteMintly')}</Text>
        </View>
        {isAdmin ? (
          <TouchableOpacity
            onPress={handleRefresh}
            disabled={runner.running}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t('dashboard.regenMonthlyNote')}
          >
            {runner.running ? (
              <ActivityIndicator size="small" color={c.accent} />
            ) : (
              <RefreshIcon color={c.accent} size={16} />
            )}
          </TouchableOpacity>
        ) : null}
      </View>
      {body}
      {notice ? <Text style={[styles.aiBody, { color: c.dim, marginTop: 8, fontSize: 13 }]}>{notice}</Text> : null}
    </View>
  );
}

interface CategoriesDonutProps extends ThemeProps {
  categories: CategorySpend[];
  periodLabel: string;
}

function CategoriesDonut({ isDark, categories, periodLabel }: CategoriesDonutProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const categoryLabel = useCategoryLabel();
  const total = categories.reduce((s, cat) => s + cat.spent, 0);

  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.hair }]}>
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: c.ink }]}>{t('dashboard.categories')}</Text>
        <Text style={{ color: c.dim, fontSize: 12, fontFamily: 'InterMedium' }}>{periodLabel}</Text>
      </View>

      {categories.length === 0 ? (
        <Text style={[styles.donutEmpty, { color: c.dim }]}>{t('dashboard.noSpending')}</Text>
      ) : (
        <View style={styles.chartRow}>
          <DonutChart
            segments={categories.map((category) => ({
              value: category.spent,
              color: CATEGORIES[category.category]?.color ?? '#888',
              label: category.category,
            }))}
            size={130}
            thickness={18}
            center={
              <View style={{ alignItems: 'center' }}>
                <Text style={[styles.donutSub, { color: c.dim }]}>{t('dashboard.spentCaps')}</Text>
                <Text
                  style={[styles.donutTotal, { color: c.ink }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {fmt(total, { cents: false })}
                </Text>
              </View>
            }
          />
          {/* Scrollable so every category's amount is reachable, not just the top
              few. Nested inside the page scroll; the inner list scrolls on touch. */}
          <ScrollView
            style={styles.legendScroll}
            contentContainerStyle={{ gap: 10 }}
            nestedScrollEnabled
            showsVerticalScrollIndicator
          >
            {categories.map((category) => {
              const cat = CATEGORIES[category.category];
              const share = total > 0 ? Math.round((category.spent / total) * 100) : 0;
              return (
                <View key={category.category} style={styles.legendRow}>
                  <View style={[styles.legendDot, { backgroundColor: cat?.color ?? '#888' }]} />
                  <Text style={[styles.legendLabel, { color: c.ink }]} numberOfLines={1}>
                    {categoryLabel(category.category)}
                  </Text>
                  <Text style={[styles.legendShare, { color: c.dim }]}>{share}%</Text>
                  <Text style={[styles.legendAmt, { color: c.ink, fontFamily: 'JetBrainsMono' }]}>
                    {fmt(category.spent, { cents: false })}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

function TipsList({ isDark }: ThemeProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const latest = useLatestAnalysis();
  const { isReadOnly } = useWalletContext();
  const isAdmin = useIsAdmin() && !isReadOnly;
  const runner = useAnalysisRunner();
  const [notice, setNotice] = useState<string | null>(null);

  const handleGenerate = async () => {
    setNotice(null);
    // The dashboard insight always targets yesterday (the day the nightly
    // schedule runs), independent of which day the shown report is for. A daily
    // analysis is unique by date, so this produces or replaces yesterday's report
    // and it becomes the latest shown. `prevGeneratedAt` guards staleness only
    // when the shown report is already yesterday's (a true regenerate). The
    // detail page's own refresh, by contrast, regenerates the viewed report's date.
    const yesterday = utcYesterdayDate();
    const current =
      latest.status === 'ready' || latest.status === 'failed' ? latest.analysis : null;
    const res = await runner.run({
      analysisDate: yesterday,
      prevGeneratedAt: current?.analysisDate === yesterday ? current.generatedAt : undefined,
    });
    if (res.outcome === 'ready' || res.outcome === 'failed') {
      await latest.reload();
    } else if (res.outcome === 'timeout') {
      setNotice(t('dashboard.insightStillGenerating'));
    } else if (res.outcome === 'forbidden') {
      setNotice(t('dashboard.insightNoPermission'));
    } else if (res.outcome === 'error') {
      setNotice(res.message ?? t('dashboard.couldNotGenerateReport'));
    }
  };

  const cardStyle = [styles.tipCard, { backgroundColor: c.card, borderColor: c.hair }];

  let content: React.ReactNode;
  if (latest.status === 'loading') {
    content = (
      <View style={cardStyle}>
        <View style={[styles.tipIcon, { backgroundColor: c.aiBg }]}>
          <Text style={{ fontSize: 16 }}>⏳</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.tipTitle, { color: c.ink }]}>{t('dashboard.loadingInsight')}</Text>
        </View>
      </View>
    );
  } else if (latest.status === 'empty') {
    content = (
      <View style={cardStyle}>
        <View style={[styles.tipIcon, { backgroundColor: c.aiBg }]}>
          <Text style={{ fontSize: 16 }}>💡</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.tipTitle, { color: c.ink }]}>{t('dashboard.todaysInsight')}</Text>
          <Text style={[styles.tipBody, { color: c.dim }]}>
            {t('dashboard.firstInsight')}
          </Text>
        </View>
      </View>
    );
  } else if (latest.status === 'failed') {
    content = (
      <View style={cardStyle}>
        <View style={[styles.tipIcon, { backgroundColor: c.aiBg }]}>
          <Text style={{ fontSize: 16 }}>⚠️</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.tipTitle, { color: c.ink }]}>{t('dashboard.analysisDidntComplete')}</Text>
          <Text style={[styles.tipBody, { color: c.dim }]} numberOfLines={2}>
            {latest.analysis.failureReason ?? t('dashboard.checkBackLater')}
          </Text>
        </View>
      </View>
    );
  } else if (latest.status === 'error') {
    content = (
      <View style={cardStyle}>
        <View style={[styles.tipIcon, { backgroundColor: c.aiBg }]}>
          <Text style={{ fontSize: 16 }}>⚠️</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.tipTitle, { color: c.ink }]}>{t('dashboard.couldntLoadInsight')}</Text>
          <Text style={[styles.tipBody, { color: c.dim }]} numberOfLines={2}>
            {latest.error}
          </Text>
        </View>
      </View>
    );
  } else {
    const analysis = latest.analysis;
    const top = topSuggestion(analysis);
    const title = top?.title ?? t('dashboard.todaysInsight');
    const icon = top ? URGENCY_ICON[top.urgency] : '💡';
    content = (
      <TouchableOpacity
        style={cardStyle}
        activeOpacity={0.75}
        onPress={() => router.push(`/analysis/${analysis.id}` as any)}
      >
        <View style={[styles.tipIcon, { backgroundColor: c.aiBg }]}>
          <Text style={{ fontSize: 16 }}>{icon}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.tipTitle, { color: c.ink }]} numberOfLines={1}>{title}</Text>
          <Text style={[styles.tipBody, { color: c.dim }]} numberOfLines={2}>{analysis.summary}</Text>
        </View>
        <Text style={{ color: c.dim, fontSize: 18 }}>›</Text>
      </TouchableOpacity>
    );
  }

  return (
    <>
      <View style={styles.insightHeaderRow}>
        <Text style={[styles.tipHeader, { color: c.dim }]}>{t('dashboard.suggestions')}</Text>
        {isAdmin ? (
          <TouchableOpacity
            onPress={handleGenerate}
            disabled={runner.running}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t('dashboard.regenDailyInsight')}
          >
            {runner.running ? (
              <ActivityIndicator size="small" color={c.dim} />
            ) : (
              <RefreshIcon color={c.dim} size={16} />
            )}
          </TouchableOpacity>
        ) : null}
      </View>
      {content}
      {notice ? <Text style={[styles.tipBody, { color: c.dim, marginTop: 6 }]}>{notice}</Text> : null}
    </>
  );
}

interface RecentTransactionsListProps extends ThemeProps {
  transactions: Transaction[];
}

function RecentTransactionsList({ isDark, transactions }: RecentTransactionsListProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  return (
    <>
      <View style={styles.recentHeader}>
        <Text style={[styles.sectionTitle, { color: c.ink }]}>{t('dashboard.recent')}</Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')}>
          <Text style={{ color: c.accent, fontSize: 14, fontFamily: 'InterMedium' }}>{t('dashboard.seeAll')}</Text>
        </TouchableOpacity>
      </View>
      <View style={[styles.txList, { backgroundColor: c.card, borderColor: c.hair }]}>
        {transactions.map((tx, index) => (
          <View
            key={tx.id}
            style={index < transactions.length - 1 ? [styles.txBorder, { borderBottomColor: c.hair }] : undefined}
          >
            <TransactionItem transaction={tx} dark={isDark} />
          </View>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 16, paddingBottom: 20 },

  headerColumn: { gap: 8 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: 8,
    paddingBottom: 12,
    gap: 12,
  },
  headerSub: { fontSize: 12, fontFamily: 'InterMedium', letterSpacing: 0.5, marginBottom: 2 },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { color: '#FFF', fontSize: 13, fontFamily: 'InterBold', letterSpacing: 0.3 },

  card: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 12,
    borderWidth: 0.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  heroTopRight: { alignItems: 'flex-end', gap: 2 },
  label: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.8, textTransform: 'uppercase' },
  daysLeft: { fontSize: 11 },
  variance: { fontSize: 12, fontFamily: 'JetBrainsMonoMedium', letterSpacing: -0.2 },
  heroAmountRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 16 },
  heroAmount: { fontSize: 44, fontFamily: 'InterBold', letterSpacing: -1.6, lineHeight: 48, flexShrink: 1 },
  heroLimit: { fontSize: 16, fontFamily: 'Inter', paddingBottom: 6 },
  stackedBar: { height: 10, borderRadius: 5, overflow: 'hidden', flexDirection: 'row', marginBottom: 14 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  balanceSplit: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  statLabel: {
    fontSize: 10,
    fontFamily: 'InterBold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  statValue: { fontSize: 17 },

  aiCard: { borderRadius: 20, padding: 18, marginBottom: 12, borderWidth: 0.5 },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  aiHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  aiDot: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  aiLabel: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.6 },
  aiBody: { fontSize: 15, fontFamily: 'Inter', lineHeight: 22, letterSpacing: -0.2 },

  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.3 },

  chartRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  legendScroll: { flex: 1, maxHeight: 150, minWidth: 0 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 8, height: 8, borderRadius: 2 },
  legendLabel: { flex: 1, fontSize: 13, fontFamily: 'Inter' },
  legendShare: { fontSize: 11, fontFamily: 'InterMedium', width: 32, textAlign: 'right' },
  legendAmt: { fontSize: 13, minWidth: 52, textAlign: 'right' },
  donutSub: { fontSize: 10, fontFamily: 'InterBold', letterSpacing: 0.5, textTransform: 'uppercase' },
  donutTotal: { fontSize: 20, fontFamily: 'InterBold', letterSpacing: -0.5, lineHeight: 24, maxWidth: 86 },
  donutEmpty: { fontSize: 13, fontFamily: 'Inter', paddingVertical: 8 },

  tipHeader: {
    fontSize: 12,
    fontFamily: 'InterBold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 4,
    marginTop: 4,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 0.5,
    marginBottom: 8,
  },
  tipIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tipTitle: { fontSize: 14, fontFamily: 'InterSemiBold', letterSpacing: -0.2, marginBottom: 2 },
  tipBody: { fontSize: 12, fontFamily: 'Inter', lineHeight: 17 },
  insightHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 8,
  },
  txList: { borderRadius: 16, overflow: 'hidden', borderWidth: 0.5 },
  txBorder: { borderBottomWidth: 0.5 },
});
