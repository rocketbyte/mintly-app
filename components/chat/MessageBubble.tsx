import { memo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Button, Notice, Text } from '@/components/primitives';
import { RichText } from '@/components/RichText';
import { radius, space } from '@/constants/theme';
import { useWalletSettings } from '@/hooks/use-me';
import { useToday } from '@/hooks/use-today';
import { ApiError, errorMessage } from '@/lib/api-error';
import { useTranslation } from '@/lib/i18n';
import { dayIn, formatDay, timeIn } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import { useAppStore } from '@/store';
import { ChatAuthor, type ChatFailure, type ChatMessage } from '@/types';
import { ProposalCard } from './ProposalCard';

interface MessageBubbleProps {
  message: ChatMessage;
  isStreaming: boolean;
}

export const MessageBubble = memo(function MessageBubble({ message, isStreaming }: MessageBubbleProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { id, from, text, proposals = [], failure } = message;

  if (from === ChatAuthor.User) {
    return (
      <View style={[styles.bubble, styles.user, { backgroundColor: theme.accentFill }]}>
        <Text tone="onAccent" selectable aria-label={`${t('chat.you')}: ${text}`}>
          {text}
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.answer}>
      {(text !== '' || isStreaming) && (
        <View style={[styles.bubble, { backgroundColor: theme.card, borderColor: theme.hair, boxShadow: theme.shadow }]}>
          {text !== '' && <RichText isPartial={isStreaming}>{text}</RichText>}
          {isStreaming && <ActivityIndicator size="small" color={theme.dim} aria-label={t('chat.answering')} style={styles.waiting} />}
        </View>
      )}
      {proposals.map((proposal) => (
        <ProposalCard key={proposal.id} messageId={id} proposal={proposal} />
      ))}
      {failure && <Failure answerId={id} failure={failure} hasText={text !== ''} />}
    </View>
  );
});

/** Why the answer is not complete, and how to go on. */
function Failure({ answerId, failure, hasText }: { answerId: string; failure: ChatFailure; hasText: boolean }) {
  const { t, language } = useTranslation();
  const { timezone } = useWalletSettings();
  const today = useToday();
  const retry = useAppStore((s) => s.retryMessage);

  if (failure.code === 'AI_DAILY_LIMIT') {
    const { resetsAt } = failure;
    const day = resetsAt && dayIn(timezone, resetsAt);
    return (
      <Notice kind="neutral" live title={t('chat.limitTitle')}>
        {resetsAt && day
          ? t(day === today ? 'chat.limitToday' : 'chat.limitDay', { time: timeIn(timezone, resetsAt), date: formatDay(day, language, today) })
          : t('chat.limitBody')}
      </Notice>
    );
  }
  const isStopped = failure.code === 'stopped';
  return (
    <Notice
      kind={isStopped ? 'neutral' : 'bad'}
      live
      title={t(hasText ? 'chat.incomplete' : isStopped ? 'chat.stopped' : 'chat.failed')}
      actions={<Button kind="secondary" icon="refresh" label={t('common.retry')} onPress={() => retry(answerId)} />}
    >
      {isStopped ? undefined : errorMessage(new ApiError(failure.code, failure.status), t)}
    </Notice>
  );
}

const styles = StyleSheet.create({
  answer: { gap: space.sm, alignItems: 'flex-start', width: '100%' },
  bubble: {
    maxWidth: '88%',
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  user: { alignSelf: 'flex-end' },
  waiting: { alignSelf: 'flex-start', marginTop: space.xs },
});
