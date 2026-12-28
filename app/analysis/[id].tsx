import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RefreshableScrollView } from '@/components/AppRefreshControl';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';

import { Colors } from '@/constants/colors';
import { useThemeColors } from '@/constants/theme';
import { useAppStore } from '@/store';
import { useIsAdmin } from '@/hooks/use-me';
import { useAnalysisById } from '@/hooks/use-analysis';
import { goBack } from '@/lib/navigation';
import { analysisKeys } from '@/lib/query-keys';
import { fmt } from '@/components/primitives';
import { useAnalysisRunner } from '@/hooks/use-analysis-runner';
import { RefreshIcon } from '@/components/icons/RefreshIcon';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import type { AnalysisSuggestion, TransactionAnalysis } from '@/types/analysis.types';

const URGENCY_LABEL_KEY: Record<AnalysisSuggestion['urgency'], TranslationKey> = {
  urgent: 'analysis.urgent',
  warn: 'analysis.warning',
  info: 'analysis.info',
};

const URGENCY_RANK: Record<AnalysisSuggestion['urgency'], number> = {
  urgent: 0,
  warn: 1,
  info: 2,
};

const URGENCY_TINT: Record<AnalysisSuggestion['urgency'], string> = {
  urgent: '#D25459',
  warn: '#C07E0D',
  info: '#4C7FD0',
};

type LoadState =
  | { kind: 'loading' }
  | { kind: 'ready'; analysis: TransactionAnalysis }
  | { kind: 'not-found' }
  | { kind: 'error'; message: string };

export default function AnalysisDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isDark = useAppStore((s) => s.isDark);
  const t = useThemeColors(isDark);
  const { t: tr } = useTranslation();
  const qc = useQueryClient();

  // The analysis is owned by the Query cache; a regenerate writes the fresh row
  // back into the same entry so this screen and any list reflect it.
  const query = useAnalysisById(id);
  const state: LoadState = deriveState(id, query);

  const bg = isDark ? Colors.backgroundDark : Colors.background;

  const isAdmin = useIsAdmin();
  const runner = useAnalysisRunner();
  const [notice, setNotice] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);

  const handleRegenerate = async () => {
    if (state.kind !== 'ready' || !id) return;
    setNotice(null);
    // Regenerate the report's own day (same workflow the nightly schedule runs).
    const res = await runner.run({
      analysisDate: state.analysis.analysisDate,
      prevGeneratedAt: state.analysis.generatedAt,
    });
    switch (res.outcome) {
      case 'ready':
      case 'failed':
        qc.setQueryData(analysisKeys.detail(id), res.analysis);
        break;
      case 'timeout':
        setNotice(tr('analysis.stillGenerating'));
        break;
      case 'forbidden':
        setForbidden(true);
        setNotice(tr('analysis.noPermission'));
        break;
      case 'error':
        setNotice(res.message ?? tr('analysis.couldNotRegen'));
        break;
    }
  };

  const canRegenerate = isAdmin && !forbidden && state.kind === 'ready';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top', 'bottom']}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={goBack} style={styles.backBtn}>
          <Text style={[styles.backText, { color: t.accent }]}>{tr('analysis.back')}</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: t.ink }]}>{tr('analysis.insight')}</Text>
        {canRegenerate ? (
          <TouchableOpacity
            onPress={handleRegenerate}
            disabled={runner.running}
            style={styles.regenBtn}
            accessibilityRole="button"
            accessibilityLabel={tr('analysis.regenReport')}
          >
            {runner.running ? (
              <ActivityIndicator size="small" color={t.accent} />
            ) : (
              <RefreshIcon color={t.accent} size={20} />
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.backBtn} />
        )}
      </View>

      {notice ? <Text style={[styles.notice, { color: t.dim }]}>{notice}</Text> : null}

      {state.kind === 'loading' && (
        <View style={styles.center}>
          <ActivityIndicator color={t.accent} />
        </View>
      )}

      {state.kind === 'not-found' && (
        <View style={styles.center}>
          <Text style={[styles.notFoundTitle, { color: t.ink }]}>{tr('analysis.notFound')}</Text>
          <Text style={[styles.notFoundBody, { color: t.dim }]}>
            {tr('analysis.notFoundBody')}
          </Text>
        </View>
      )}

      {state.kind === 'error' && (
        <View style={styles.center}>
          <Text style={[styles.notFoundTitle, { color: t.ink }]}>{tr('analysis.couldNotLoad')}</Text>
          <Text style={[styles.notFoundBody, { color: t.dim }]}>{state.message || tr('analysis.failedToLoad')}</Text>
        </View>
      )}

      {state.kind === 'ready' && <Body analysis={state.analysis} isDark={isDark} />}
    </SafeAreaView>
  );
}

/** Maps the analysis-by-id query into the screen's discriminated load state. */
function deriveState(
  id: string | undefined,
  query: ReturnType<typeof useAnalysisById>,
): LoadState {
  if (!id) return { kind: 'not-found' };
  if (query.isPending) return { kind: 'loading' };
  if (query.isError) {
    const status = (query.error as { status?: number })?.status;
    return status === 404
      ? { kind: 'not-found' }
      : { kind: 'error', message: (query.error as Error)?.message ?? '' };
  }
  return query.data ? { kind: 'ready', analysis: query.data } : { kind: 'not-found' };
}

function Body({ analysis, isDark }: { analysis: TransactionAnalysis; isDark: boolean }) {
  const t = useThemeColors(isDark);
  const { t: tr } = useTranslation();
  const isFailed = analysis.status === 'failed';
  const suggestions = [...analysis.suggestions].sort(
    (a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency]
  );
  const { inputs } = analysis;

  return (
    <RefreshableScrollView style={{ flex: 1 }} contentContainerStyle={styles.scroll}>
      <Text style={[styles.headerDate, { color: t.dim }]}>{analysis.analysisDate}</Text>
      <Text style={[styles.headerStatus, { color: isFailed ? '#D25459' : t.ink }]}>
        {isFailed ? tr('analysis.didNotComplete') : tr('analysis.yesterdaysAnalysis')}
      </Text>

      {isFailed && analysis.failureReason ? (
        <Text style={[styles.failureReason, { color: t.dim }]}>{analysis.failureReason}</Text>
      ) : null}

      {analysis.fullSummary ? (
        <View style={[styles.section, { backgroundColor: t.card, borderColor: t.hair }]}>
          <Text style={[styles.sectionTitle, { color: t.ink }]}>{tr('analysis.summary')}</Text>
          <Text style={[styles.summaryText, { color: t.ink }]}>{analysis.fullSummary}</Text>
        </View>
      ) : null}

      <View style={[styles.section, { backgroundColor: t.card, borderColor: t.hair }]}>
        <Text style={[styles.sectionTitle, { color: t.ink }]}>{tr('analysis.inputs')}</Text>
        <InputRow label={tr('analysis.transactions')} value={String(inputs.transactionCount)} t={t} />
        <InputRow label={tr('analysis.income')} value={fmt(inputs.totals.income)} t={t} />
        <InputRow label={tr('analysis.expenses')} value={fmt(inputs.totals.expenses)} t={t} />
        <InputRow label={tr('analysis.net')} value={fmt(inputs.totals.net, { sign: true })} t={t} />
        <InputRow label={tr('analysis.balance')} value={fmt(inputs.balance)} t={t} />
        {inputs.budgetSnapshot ? (
          <>
            <View style={[styles.divider, { backgroundColor: t.hair }]} />
            <InputRow label={tr('analysis.budget')} value={fmt(inputs.budgetSnapshot.totalBudget)} t={t} />
            <InputRow label={tr('analysis.spent')} value={fmt(inputs.budgetSnapshot.totalSpent)} t={t} />
            <InputRow label={tr('analysis.used')} value={`${inputs.budgetSnapshot.percentUsed.toFixed(0)}%`} t={t} />
            <InputRow
              label={tr('analysis.daysLeft')}
              value={String(inputs.budgetSnapshot.daysRemainingInPeriod)}
              t={t}
            />
          </>
        ) : null}
      </View>

      {suggestions.length > 0 && (
        <View style={[styles.section, { backgroundColor: t.card, borderColor: t.hair }]}>
          <Text style={[styles.sectionTitle, { color: t.ink }]}>{tr('analysis.suggestions')}</Text>
          {suggestions.map((s) => (
            <View key={s.id} style={styles.suggestion}>
              <View style={[styles.urgencyPill, { backgroundColor: URGENCY_TINT[s.urgency] }]}>
                <Text style={styles.urgencyText}>{tr(URGENCY_LABEL_KEY[s.urgency])}</Text>
              </View>
              <Text style={[styles.suggestionTitle, { color: t.ink }]}>{s.title}</Text>
              <Text style={[styles.suggestionBody, { color: t.dim }]}>{s.body}</Text>
              {s.category ? (
                <Text style={[styles.suggestionCategory, { color: t.dim }]}>{s.category}</Text>
              ) : null}
            </View>
          ))}
        </View>
      )}
    </RefreshableScrollView>
  );
}

function InputRow({ label, value, t }: { label: string; value: string; t: ReturnType<typeof useThemeColors> }) {
  return (
    <View style={styles.inputRow}>
      <Text style={[styles.inputLabel, { color: t.dim }]}>{label}</Text>
      <Text style={[styles.inputValue, { color: t.ink, fontFamily: 'JetBrainsMono' }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  navTitle: { fontSize: 16, fontFamily: 'InterSemiBold' },
  backBtn: { minWidth: 60 },
  backText: { fontSize: 16, fontFamily: 'InterMedium' },
  regenBtn: { minWidth: 90, alignItems: 'flex-end', paddingVertical: 4 },
  regenText: { fontSize: 15, fontFamily: 'InterSemiBold' },
  notice: { fontSize: 13, fontFamily: 'Inter', paddingHorizontal: 16, paddingBottom: 8 },
  scroll: { padding: 16, paddingBottom: 48, gap: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  notFoundTitle: { fontSize: 18, fontFamily: 'InterSemiBold', marginBottom: 6 },
  notFoundBody: { fontSize: 14, fontFamily: 'Inter', textAlign: 'center' },
  headerDate: { fontSize: 12, fontFamily: 'InterMedium', letterSpacing: 0.8 },
  headerStatus: { fontSize: 22, fontFamily: 'InterSemiBold', marginTop: 4, marginBottom: 8 },
  failureReason: { fontSize: 13, fontFamily: 'Inter', marginBottom: 8 },
  section: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    gap: 8,
  },
  sectionTitle: { fontSize: 13, fontFamily: 'InterSemiBold', letterSpacing: 0.4, marginBottom: 8 },
  summaryText: { fontSize: 14, fontFamily: 'Inter', lineHeight: 21 },
  inputRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  inputLabel: { fontSize: 13, fontFamily: 'Inter' },
  inputValue: { fontSize: 14 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 4 },
  suggestion: { paddingVertical: 10, gap: 4 },
  urgencyPill: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginBottom: 4 },
  urgencyText: { fontSize: 10, fontFamily: 'InterSemiBold', color: '#FFF', letterSpacing: 0.4 },
  suggestionTitle: { fontSize: 14, fontFamily: 'InterSemiBold' },
  suggestionBody: { fontSize: 13, fontFamily: 'Inter', lineHeight: 19 },
  suggestionCategory: { fontSize: 11, fontFamily: 'InterMedium', marginTop: 2 },
});
