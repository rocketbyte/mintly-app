import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { Colors } from '@/constants/colors';
import { useThemeColors } from '@/constants/theme';
import { useAppStore, selectIsAdmin } from '@/store';
import { fmt } from '@/components/primitives';
import { getAnalysisById } from '@/services/analysis.service';
import { useAnalysisRunner } from '@/hooks/use-analysis-runner';
import { RefreshIcon } from '@/components/icons/RefreshIcon';
import type { AnalysisSuggestion, TransactionAnalysis } from '@/types/analysis.types';

const URGENCY_LABEL: Record<AnalysisSuggestion['urgency'], string> = {
  urgent: 'URGENT',
  warn: 'WARNING',
  info: 'INFO',
};

const URGENCY_RANK: Record<AnalysisSuggestion['urgency'], number> = {
  urgent: 0,
  warn: 1,
  info: 2,
};

const URGENCY_TINT: Record<AnalysisSuggestion['urgency'], string> = {
  urgent: '#E5484D',
  warn: '#F5A524',
  info: '#3E63DD',
};

type LoadState =
  | { kind: 'loading' }
  | { kind: 'ready'; analysis: TransactionAnalysis }
  | { kind: 'not-found' }
  | { kind: 'error'; message: string };

export default function AnalysisDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isDark } = useAppStore();
  const t = useThemeColors(isDark);
  const [state, setState] = useState<LoadState>({ kind: 'loading' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!id) {
        setState({ kind: 'not-found' });
        return;
      }
      try {
        const analysis = await getAnalysisById(id);
        if (!cancelled) setState({ kind: 'ready', analysis });
      } catch (err: any) {
        if (cancelled) return;
        if (err?.status === 404) setState({ kind: 'not-found' });
        else setState({ kind: 'error', message: err?.message ?? 'Failed to load analysis' });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const bg = isDark ? Colors.backgroundDark : Colors.background;

  const isAdmin = useAppStore(selectIsAdmin);
  const runner = useAnalysisRunner();
  const [notice, setNotice] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);

  const handleRegenerate = async () => {
    if (state.kind !== 'ready') return;
    setNotice(null);
    // Regenerate the report's own day (same workflow the nightly schedule runs).
    const res = await runner.run({
      analysisDate: state.analysis.analysisDate,
      prevGeneratedAt: state.analysis.generatedAt,
    });
    switch (res.outcome) {
      case 'ready':
      case 'failed':
        setState({ kind: 'ready', analysis: res.analysis });
        break;
      case 'timeout':
        setNotice('Still generating — it’ll appear here shortly.');
        break;
      case 'forbidden':
        setForbidden(true);
        setNotice('You don’t have permission to regenerate this report.');
        break;
      case 'error':
        setNotice(res.message ?? 'Could not regenerate. Please try again.');
        break;
    }
  };

  const canRegenerate = isAdmin && !forbidden && state.kind === 'ready';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top', 'bottom']}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: t.accent }]}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: t.ink }]}>Insight</Text>
        {canRegenerate ? (
          <TouchableOpacity
            onPress={handleRegenerate}
            disabled={runner.running}
            style={styles.regenBtn}
            accessibilityRole="button"
            accessibilityLabel="Regenerate report"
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
          <Text style={[styles.notFoundTitle, { color: t.ink }]}>Not found</Text>
          <Text style={[styles.notFoundBody, { color: t.dim }]}>
            This insight doesn't exist or isn't available to your account.
          </Text>
        </View>
      )}

      {state.kind === 'error' && (
        <View style={styles.center}>
          <Text style={[styles.notFoundTitle, { color: t.ink }]}>Couldn't load</Text>
          <Text style={[styles.notFoundBody, { color: t.dim }]}>{state.message}</Text>
        </View>
      )}

      {state.kind === 'ready' && <Body analysis={state.analysis} isDark={isDark} />}
    </SafeAreaView>
  );
}

function Body({ analysis, isDark }: { analysis: TransactionAnalysis; isDark: boolean }) {
  const t = useThemeColors(isDark);
  const isFailed = analysis.status === 'failed';
  const suggestions = [...analysis.suggestions].sort(
    (a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency]
  );
  const { inputs } = analysis;

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scroll}>
      <Text style={[styles.headerDate, { color: t.dim }]}>{analysis.analysisDate}</Text>
      <Text style={[styles.headerStatus, { color: isFailed ? '#E5484D' : t.ink }]}>
        {isFailed ? 'Analysis did not complete' : "Yesterday's analysis"}
      </Text>

      {isFailed && analysis.failureReason ? (
        <Text style={[styles.failureReason, { color: t.dim }]}>{analysis.failureReason}</Text>
      ) : null}

      {analysis.fullSummary ? (
        <View style={[styles.section, { backgroundColor: t.card, borderColor: t.hair }]}>
          <Text style={[styles.sectionTitle, { color: t.ink }]}>Summary</Text>
          <Text style={[styles.summaryText, { color: t.ink }]}>{analysis.fullSummary}</Text>
        </View>
      ) : null}

      <View style={[styles.section, { backgroundColor: t.card, borderColor: t.hair }]}>
        <Text style={[styles.sectionTitle, { color: t.ink }]}>Inputs</Text>
        <InputRow label="Transactions" value={String(inputs.transactionCount)} t={t} />
        <InputRow label="Income" value={fmt(inputs.totals.income)} t={t} />
        <InputRow label="Expenses" value={fmt(inputs.totals.expenses)} t={t} />
        <InputRow label="Net" value={fmt(inputs.totals.net, { sign: true })} t={t} />
        <InputRow label="Balance" value={fmt(inputs.balance)} t={t} />
        {inputs.budgetSnapshot ? (
          <>
            <View style={[styles.divider, { backgroundColor: t.hair }]} />
            <InputRow label="Budget" value={fmt(inputs.budgetSnapshot.totalBudget)} t={t} />
            <InputRow label="Spent" value={fmt(inputs.budgetSnapshot.totalSpent)} t={t} />
            <InputRow label="Used" value={`${inputs.budgetSnapshot.percentUsed.toFixed(0)}%`} t={t} />
            <InputRow
              label="Days left in period"
              value={String(inputs.budgetSnapshot.daysRemainingInPeriod)}
              t={t}
            />
          </>
        ) : null}
      </View>

      {suggestions.length > 0 && (
        <View style={[styles.section, { backgroundColor: t.card, borderColor: t.hair }]}>
          <Text style={[styles.sectionTitle, { color: t.ink }]}>Suggestions</Text>
          {suggestions.map((s) => (
            <View key={s.id} style={styles.suggestion}>
              <View style={[styles.urgencyPill, { backgroundColor: URGENCY_TINT[s.urgency] }]}>
                <Text style={styles.urgencyText}>{URGENCY_LABEL[s.urgency]}</Text>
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
    </ScrollView>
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
