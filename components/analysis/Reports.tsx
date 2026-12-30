import type { ReactNode } from 'react';
import { router } from 'expo-router';
import { Icon } from '@/components/icons';
import { Button, Card, Loading, Skeleton, Text } from '@/components/primitives';
import { RichText } from '@/components/RichText';
import { useAmountText } from '@/hooks/use-amount-text';
import { useLatestMonthlyNote, useLatestReport, useRewriteNote, useRewriteReport } from '@/hooks/use-reports';
import { useToday } from '@/hooks/use-today';
import { errorMessage } from '@/lib/api-error';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { formatLongDay, formatMonth } from '@/lib/period';

interface ReportCardProps {
  title: string;
  query: { isPending: boolean; isError: boolean; error: unknown; refetch: () => unknown };
  children: ReactNode;
  action?: ReactNode;
  problem: TranslationKey | null;
}

/** On the surface of what the assistant writes. */
function ReportCard({ title, query, children, action, problem }: ReportCardProps) {
  const { t } = useTranslation();
  return (
    <Card kind="ai" title={title} start={<Icon name="assistant" tone="ai" />}>
      {query.isError ? (
        <>
          <Text tone="dim" role="alert">
            {errorMessage(query.error, t)}
          </Text>
          <Button kind="quiet" icon="refresh" label={t('common.retry')} onPress={() => void query.refetch()} />
        </>
      ) : query.isPending ? (
        <Loading>
          <Skeleton />
          <Skeleton width="80%" />
        </Loading>
      ) : (
        children
      )}
      {action}
      {problem && (
        <Text size="label" tone="dim" role="status">
          {t(problem)}
        </Text>
      )}
    </Card>
  );
}

/** The assistant's note about the month so far. */
export function MonthlyNote() {
  const { t, language } = useTranslation();
  const query = useLatestMonthlyNote();
  const note = query.data;
  const { canRun, rewrite, isRunning, problem } = useRewriteNote(note);

  return (
    <ReportCard
      title={t('home.monthlyNote')}
      query={query}
      problem={problem}
      action={
        canRun && (
          <Button
            kind="quiet"
            icon="refresh"
            label={t('analysis.regenNote')}
            busy={isRunning}
            onPress={rewrite}
          />
        )
      }
    >
      {note?.status === 'ready' && note.note ? (
        <>
          <Text size="label" tone="dim">
            {formatMonth(`${note.year}-${String(note.month).padStart(2, '0')}-01`, language)}
          </Text>
          <RichText>{note.note}</RichText>
        </>
      ) : (
        <Text tone="dim">{t(note ? 'analysis.noteFailed' : 'analysis.noteEmpty')}</Text>
      )}
    </ReportCard>
  );
}

/** The assistant's report about the last day it looked at. */
export function DailyReport() {
  const { t, language } = useTranslation();
  const write = useAmountText();
  const query = useLatestReport();
  const today = useToday();
  const report = query.data;
  const { canRun, rewrite, isRunning, problem } = useRewriteReport(report);

  return (
    <ReportCard
      title={t('analysis.dailyReport')}
      query={query}
      problem={problem}
      action={
        canRun && (
          <Button
            kind="quiet"
            icon="refresh"
            label={t('analysis.regenReport')}
            busy={isRunning}
            onPress={rewrite}
          />
        )
      }
    >
      {report ? (
        <>
          <Text size="label" tone="dim">
            {formatLongDay(report.analysisDate, language, today)}
          </Text>
          <Text>{report.status === 'failed' ? t('analysis.didNotComplete') : write(report.summary)}</Text>
          <Button
            kind="quiet"
            leads
            label={t('analysis.openReport')}
            onPress={() => router.push({ pathname: '/analysis/[id]', params: { id: report.id } })}
          />
        </>
      ) : (
        <Text tone="dim">{t('analysis.reportEmpty')}</Text>
      )}
    </ReportCard>
  );
}
