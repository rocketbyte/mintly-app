import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, EmptyState, ErrorState, Loading, Notice, Screen, Skeleton, SkeletonRows, Stat, Text } from '@/components/primitives';
import { Suggestion } from '@/components/analysis/Suggestion';
import { Icon } from '@/components/icons';
import { RichText } from '@/components/RichText';
import { space } from '@/constants/theme';
import { useMoney } from '@/hooks/use-money';
import { useCanRunReports, useReport, useRunReport } from '@/hooks/use-reports';
import { useToday } from '@/hooks/use-today';
import { ApiError } from '@/lib/api-error';
import { URGENCY } from '@/lib/insight-text';
import { useTranslation } from '@/lib/i18n';
import { formatLongDay } from '@/lib/period';
import type { TransactionAnalysis } from '@/types/analysis.types';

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
          title={t('analysis.notFound')}
          actions={<Button label={t('home.seeSpending')} onPress={() => router.replace('/analysis')} />}
        >
          {t('analysis.notFoundBody')}
        </EmptyState>
      ) : query.isError ? (
        <ErrorState title={t('analysis.couldNotLoad')} error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <Loading>
          <Skeleton width="60%" text="title" />
          <Card kind="ai">
            <Skeleton width="35%" text="title" />
            {[0, 1, 2, 3, 4].map((line) => (
              <Skeleton key={line} width={line === 4 ? '70%' : '100%'} />
            ))}
          </Card>
          <Card flush>
            <SkeletonRows flush />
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
      <Text size="title" weight="bold" heading={2}>
        {formatLongDay(report.analysisDate, language, today)}
      </Text>
      {report.status === 'failed' && <Notice kind="warning" title={t('analysis.didNotComplete')} />}
      {report.fullSummary !== '' && (
        <Card kind="ai" start={<Icon name="assistant" tone="ai" />} title={t('analysis.summary')}>
          <RichText>{report.fullSummary}</RichText>
        </Card>
      )}
      {suggestions.length > 0 && (
        <Card title={t('analysis.suggestions')} flush>
          {suggestions.map((suggestion, index) => (
            <Suggestion key={suggestion.id} suggestion={suggestion} divided={index > 0} />
          ))}
        </Card>
      )}
      <Card title={t('analysis.inputs')}>
        <View style={styles.stats}>
          <Stat label={t('analysis.transactions')} value={String(inputs.transactionCount)} />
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
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg },
});
