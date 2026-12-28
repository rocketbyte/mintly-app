import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Badge, Button, Card, EmptyState, ErrorState, Loading, Notice, Screen, Skeleton, Stat, Text, type StatusKind } from '@/components/primitives';
import { RichText } from '@/components/RichText';
import { space } from '@/constants/theme';
import { useMoney } from '@/hooks/use-money';
import { useCanRunReports, useReport, useRunReport } from '@/hooks/use-reports';
import { useToday } from '@/hooks/use-today';
import { ApiError } from '@/lib/api-error';
import { useTranslation } from '@/lib/i18n';
import { formatLongDay } from '@/lib/period';
import type { AnalysisSuggestion, TransactionAnalysis } from '@/types/analysis.types';

const URGENCY = {
  urgent: { rank: 0, kind: 'bad', label: 'analysis.urgent' },
  warn: { rank: 1, kind: 'warning', label: 'analysis.warning' },
  info: { rank: 2, kind: 'info', label: 'analysis.info' },
} as const satisfies Record<AnalysisSuggestion['urgency'], { rank: number; kind: StatusKind; label: string }>;

/** One day's report by the assistant. */
export function ReportScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useReport(id);
  const isMissing = query.error instanceof ApiError && query.error.status === 404;

  return (
    <Screen title={t('analysis.report')} parent="/analysis">
      {query.data ? (
        <Report report={query.data} />
      ) : isMissing ? (
        <EmptyState
          icon="note"
          title={t('analysis.notFound')}
          actions={<Button label={t('home.seeAnalysis')} onPress={() => router.replace('/analysis')} />}
        >
          {t('analysis.notFoundBody')}
        </EmptyState>
      ) : query.isError ? (
        <ErrorState title={t('analysis.couldNotLoad')} error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <Loading>
          <Skeleton width="60%" height={28} />
          <Card>
            <Skeleton />
            <Skeleton />
            <Skeleton width="70%" />
          </Card>
        </Loading>
      )}
    </Screen>
  );
}

function Report({ report }: { report: TransactionAnalysis }) {
  const { t, language } = useTranslation();
  const today = useToday();
  const canRun = useCanRunReports();
  const { run, isRunning, problem } = useRunReport();
  const money = useMoney();
  const { inputs, currency } = report;
  const budget = inputs.budgetSnapshot;
  const suggestions = [...report.suggestions].sort((a, b) => URGENCY[a.urgency].rank - URGENCY[b.urgency].rank);

  return (
    <>
      <Text size="title" weight="semibold" heading={2}>
        {formatLongDay(report.analysisDate, language, today)}
      </Text>
      {report.status === 'failed' && <Notice kind="warning" title={t('analysis.didNotComplete')} />}
      {report.fullSummary !== '' && (
        <Card title={t('analysis.summary')}>
          <RichText>{report.fullSummary}</RichText>
        </Card>
      )}
      {suggestions.length > 0 && (
        <Card title={t('analysis.suggestions')}>
          {suggestions.map(({ id, urgency, title, body }) => (
            <View key={id} style={styles.suggestion}>
              <Badge kind={URGENCY[urgency].kind} label={t(URGENCY[urgency].label)} />
              <Text weight="semibold">{title}</Text>
              <Text tone="dim">{body}</Text>
            </View>
          ))}
        </Card>
      )}
      <Card title={t('analysis.inputs')}>
        <View style={styles.stats}>
          <Stat label={t('nav.transactions')} value={String(inputs.transactionCount)} />
          <Stat label={t('dashboard.income')} value={money(inputs.totals.income, { currency })} />
          <Stat label={t('dashboard.expenses')} value={money(inputs.totals.expenses, { currency })} />
          {budget && <Stat label={t('analysis.budget')} value={money(budget.totalBudget, { currency })} />}
          {budget && <Stat label={t('analysis.used')} value={`${Math.round(budget.percentUsed)}%`} />}
        </View>
      </Card>
      {canRun && (
        <Button
          kind="secondary"
          icon="refresh"
          label={t('analysis.regenReport')}
          busy={isRunning}
          onPress={() => run({ analysisDate: report.analysisDate, prevGeneratedAt: report.generatedAt })}
        />
      )}
      {problem && (
        <Text size="label" tone="dim" role="status">
          {t(problem)}
        </Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  suggestion: { gap: space.xs, alignItems: 'flex-start' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg },
});
