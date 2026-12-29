import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Chip, ChipRow, EmptyState, ErrorState, Field, IconButton, Loading, PageHeader, Screen, Skeleton } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useInsights, usePeriod } from '@/hooks/use-insights';
import { useWalletContext, useWallets } from '@/hooks/use-wallets';
import { chatSuggestions } from '@/lib/chat-suggestions';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';
import { MessageBubble } from './MessageBubble';

/** The longest question the server takes. */
const MAX_LENGTH = 4000;
/** Nearer to the end than this, new text keeps the end in view. */
const NEAR_END = 120;

/** Questions about the wallet, and transactions told in words. */
export function ChatScreen() {
  const { t } = useTranslation();
  const { activeWallet, isReadOnly } = useWalletContext();
  const wallets = useWallets();
  const messages = useAppStore((s) => s.messages);
  const streamingId = useAppStore((s) => s.streamingMessageId);
  const list = useRef<ScrollView>(null);
  const isAtEnd = useRef(true);

  if (!activeWallet && !isReadOnly) {
    return (
      <Screen title={t('nav.assistant')}>
        {wallets.isError ? (
          <ErrorState title={t('chat.loadError')} error={wallets.error} onRetry={() => void wallets.refetch()} />
        ) : (
          <Loading>
            <Skeleton height={56} />
            <Skeleton width="70%" height={56} />
          </Loading>
        )}
      </Screen>
    );
  }
  if (isReadOnly) {
    return (
      <Screen title={t('nav.assistant')}>
        <EmptyState icon="lock" title={t('chat.readOnlyTitle')}>
          {t('chat.readOnlyBody')}
        </EmptyState>
      </Screen>
    );
  }

  const showEnd = () => list.current?.scrollToEnd({ animated: false });
  return (
    <Screen fixed header={<PageHeader title={t('nav.assistant')} />}>
      <ScrollView
        ref={list}
        style={styles.list}
        contentContainerStyle={styles.messages}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={100}
        onScroll={({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
          isAtEnd.current = contentSize.height - contentOffset.y - layoutMeasurement.height < NEAR_END;
        }}
        onContentSizeChange={() => {
          if (isAtEnd.current) showEnd();
        }}
        onLayout={showEnd}
      >
        {messages.length === 0 && (
          <EmptyState icon="assistant" title={t('chat.emptyTitle')}>
            {t('chat.emptyBody')}
          </EmptyState>
        )}
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} isStreaming={message.id === streamingId} />
        ))}
      </ScrollView>
      <Composer
        onSend={() => {
          isAtEnd.current = true;
        }}
      />
    </Screen>
  );
}

function Composer({ onSend }: { onSend: () => void }) {
  const { t } = useTranslation();
  const categoryLabel = useCategoryLabel();
  const isAnswering = useAppStore((s) => s.streamingMessageId !== null);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const cancelStream = useAppStore((s) => s.cancelStream);
  const summary = useInsights(usePeriod('thisMonth')).data;
  const [draft, setDraft] = useState('');
  const suggestions = isAnswering ? [] : chatSuggestions(summary, { t, categoryLabel });

  const send = (text: string) => {
    if (!text.trim() || isAnswering) return;
    onSend();
    sendMessage(text);
  };
  const sendDraft = () => {
    send(draft);
    if (!isAnswering) setDraft('');
  };

  return (
    <View style={styles.composer}>
      {suggestions.length > 0 && (
        <ChipRow>
          {suggestions.map((question) => (
            <Chip key={question} label={question} onPress={() => send(question)} />
          ))}
        </ChipRow>
      )}
      <View style={styles.input}>
        <View style={styles.field}>
          <Field
            hideLabel
            label={t('chat.inputLabel')}
            placeholder={t('chat.inputPlaceholder')}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={sendDraft}
            submitBehavior="submit"
            returnKeyType="send"
            maxLength={MAX_LENGTH}
          />
        </View>
        {isAnswering ? (
          <IconButton filled icon="stop" label={t('chat.stop')} onPress={cancelStream} />
        ) : (
          <IconButton filled icon="send" label={t('chat.send')} disabled={!draft.trim()} onPress={sendDraft} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  messages: { gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md },
  composer: { gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.md },
  input: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  field: { flex: 1 },
});
