import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Suggestion } from '@/components/analysis/Suggestion';
import { Icon } from '@/components/icons';
import { Button, Card, IconButton, ListRow, Loading, Skeleton, Text } from '@/components/primitives';
import { RichText } from '@/components/RichText';
import { CARD_PADDING, space, textSize } from '@/constants/theme';
import { useAmountText } from '@/hooks/use-amount-text';
import { useLatestMonthlyNote, useLatestReport, useRewriteNote, useRewriteReport } from '@/hooks/use-reports';
import { useToday } from '@/hooks/use-today';
import { useWalletContext } from '@/hooks/use-wallets';
import { errorMessage } from '@/lib/api-error';
import { URGENCY } from '@/lib/insight-text';
import { useTranslation } from '@/lib/i18n';
import { addDays, formatLongDay, formatMonth, monthOf } from '@/lib/period';
import { parseRichText } from '@/lib/rich-text';
import { useAppStore } from '@/store';
import type { InsightsSummary } from '@/types';

interface FailedProps {
  query: { error: unknown; refetch: () => unknown };
}

/** Only this block could not be loaded. */
function Failed({ query }: FailedProps) {
  const { t } = useTranslation();
  return (
    <View role="alert" style={styles.failed}>
      <Text tone="dim">{errorMessage(query.error, t)}</Text>
      <Button kind="quiet" icon="refresh" label={t('common.retry')} onPress={() => void query.refetch()} />
    </View>
  );
}

const Waiting = () => (
  <Loading>
    <Skeleton />
    <Skeleton width="80%" />
  </Loading>
);

const LINES = 4;
/** `4 lines` of text in the unit that text is measured in. */
const lineHeight = textSize.body.lineHeight as number | string;
const FOUR_LINES = (typeof lineHeight === 'string' ? `${parseFloat(lineHeight) * LINES}rem` : lineHeight * LINES) as number;

/** What the assistant wrote about the month that is on screen. */
export function NoteCard({ summary: { period } }: { summary: InsightsSummary }) {
  const { t, language } = useTranslation();
  const query = useLatestMonthlyNote();
  const { isReadOnly } = useWalletContext();
  const ask = useAppStore((s) => s.setChatDraft);
  const { canRun, rewrite, isRunning, problem } = useRewriteNote(query.data);
  const note = query.data;
  const month = note ? `${note.year}-${String(note.month).padStart(2, '0')}` : null;
  const isOfPeriod = month === monthOf(period.startDate) && month === monthOf(period.endDate);
  if (!period.isCurrentMonth && !isOfPeriod) return null;
  const text = isOfPeriod && note?.status === 'ready' ? note.note : '';

  return (
    <Card
      kind="ai"
      title={t('home.monthlyNote')}
      start={<Icon name="assistant" tone="ai" />}
      action={
        canRun && period.isCurrentMonth && !query.isPending && (
          <View style={styles.edge}>
            <IconButton icon="refresh" tone="ai" label={t('analysis.regenNote')} disabled={isRunning} onPress={rewrite} />
          </View>
        )
      }
    >
      {query.isError ? (
        <Failed query={query} />
      ) : query.isPending ? (
        <Waiting />
      ) : text ? (
        <>
          <Note key={text} text={text} />
          {!isReadOnly && (
            <Button
              kind="quiet"
              leads
              label={t('home.askAbout')}
              style={styles.last}
              onPress={() => {
                ask(t('chat.ask.note', { month: formatMonth(period.startDate, language) }));
                router.navigate('/chat');
              }}
            />
          )}
        </>
      ) : (
        <Text tone="dim">{t(isOfPeriod ? 'analysis.noteFailed' : 'home.noteSoon')}</Text>
      )}
      <Progress isRunning={isRunning} problem={problem && t(problem)} />
    </Card>
  );
}

/** Up to four lines, and the rest when it is asked for. */
function Note({ text }: { text: string }) {
  const { t } = useTranslation();
  const write = useAmountText();
  const [isOpen, setOpen] = useState(false);
  const [height, setHeight] = useState({ all: 0, shown: 0 });
  if (isOpen) return <RichText>{text}</RichText>;
  const plain = parseRichText(write(text))
    .map(({ marker, spans }) => (marker && marker !== '•' ? `${marker} ` : '') + spans.map((span) => span.text).join(''))
    .join(' ');
  return (
    <>
      <View style={styles.note} onLayout={({ nativeEvent: { layout } }) => setHeight((now) => ({ ...now, shown: layout.height }))}>
        <Text onLayout={({ nativeEvent: { layout } }) => setHeight((now) => ({ ...now, all: layout.height }))}>{plain}</Text>
      </View>
      {height.all > height.shown + 2 && <Button kind="quiet" label={t('home.readAll')} onPress={() => setOpen(true)} />}
    </>
  );
}

function Progress({ isRunning, problem }: { isRunning: boolean; problem: ReactNode }) {
  const { t } = useTranslation();
  if (!isRunning && !problem) return null;
  return (
    <Text size="label" tone="dim" role="status">
      {isRunning ? t('home.writing') : problem}
    </Text>
  );
}

const MAX_SUGGESTIONS = 2;

/** What the latest daily report suggests, the most urgent first. */
export function SuggestionsCard() {
  const { t, language } = useTranslation();
  const today = useToday();
  const write = useAmountText();
  const query = useLatestReport();
  const report = query.data;
  const { canRun, rewrite, isRunning, problem } = useRewriteReport(report);
  const suggestions = [...(report?.suggestions ?? [])]
    .sort((a, b) => URGENCY[a.urgency].rank - URGENCY[b.urgency].rank)
    .slice(0, MAX_SUGGESTIONS);
  const href = report && ({ pathname: '/analysis/[id]', params: { id: report.id } } as const);
  const isOld = !!report && report.analysisDate < addDays(today, -1);

  return (
    <Card
      flush
      title={t('analysis.suggestions')}
      action={
        canRun && !query.isPending && (
          <View style={styles.edge}>
            <IconButton icon="refresh" tone="dim" label={t('analysis.regenReport')} disabled={isRunning} onPress={rewrite} />
          </View>
        )
      }
    >
      {isOld && (
        <Text size="label" tone="dim" style={styles.date}>
          {formatLongDay(report.analysisDate, language, today)}
        </Text>
      )}
      {report && href ? (
        suggestions.length > 0 ? (
          suggestions.map((suggestion, index) => (
            <Suggestion key={suggestion.id} suggestion={suggestion} href={href} divided={index > 0} />
          ))
        ) : (
          <ListRow
            title={t(report.status === 'failed' ? 'analysis.didNotComplete' : 'analysis.dailyReport')}
            detail={
              <Text size="label" tone="dim" numberOfLines={3}>
                {write(report.summary)}
              </Text>
            }
            href={href}
          />
        )
      ) : (
        <View style={styles.inset}>
          {query.isError ? <Failed query={query} /> : query.isPending ? <Waiting /> : <Text tone="dim">{t('analysis.reportEmpty')}</Text>}
        </View>
      )}
      {(isRunning || problem) && (
        <View style={styles.inset}>
          <Progress isRunning={isRunning} problem={problem && t(problem)} />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  // The icon, not the space to touch it, ends where the text does.
  edge: { marginRight: -space.md },
  last: { marginVertical: -space.sm },
  failed: { gap: space.xs },
  note: { maxHeight: FOUR_LINES, overflow: 'hidden' },
  date: { paddingHorizontal: CARD_PADDING },
  inset: { paddingHorizontal: CARD_PADDING, paddingTop: space.xs, paddingBottom: CARD_PADDING },
});
