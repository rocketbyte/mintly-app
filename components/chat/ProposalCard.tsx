import { View, StyleSheet } from 'react-native';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Button, Card, Notice, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { formatLongDay } from '@/lib/period';
import { formOfDraft } from '@/lib/transaction-form';
import { useAppStore } from '@/store';
import type { Proposal } from '@/types';

/** A transaction the assistant understood. Nothing is saved until the user says so. */
export function ProposalCard({ messageId, proposal }: { messageId: string; proposal: Proposal }) {
  const { t, language } = useTranslation();
  const money = useMoney();
  const categoryLabel = useCategoryLabel();
  const { timezone } = useWalletSettings();
  const today = useToday();
  const save = useAppStore((s) => s.saveProposal);
  const mark = useAppStore((s) => s.markProposal);
  const openSheet = useAppStore((s) => s.openTransactionSheet);
  const { id, transaction, status } = proposal;
  const { kind, amount, currency, merchant, category, day } = formOfDraft(transaction, { today, timezone, now: () => new Date() });
  const isOpen = status === 'open' || status === 'saving' || status === 'refused';

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <CategoryBadge category={category} />
        <View style={styles.text}>
          <Text size="label" tone="dim">
            {t(`transactions.kinds.${kind}`)}
          </Text>
          <Text weight="semibold">{merchant}</Text>
          <Text size="label" tone="dim">
            {kind === 'card_payment' ? formatLongDay(day, language, today) : `${categoryLabel(category)} · ${formatLongDay(day, language, today)}`}
          </Text>
        </View>
      </View>
      <Text size="figure" weight="bold" figures>
        {money(amount ?? 0, { currency })}
      </Text>
      {kind === 'card_payment' && (
        <Text size="label" tone="dim">
          {t('cards.payingIsNotSpending')}
        </Text>
      )}
      {status === 'refused' && (
        <Notice kind="bad" live>
          {t('chat.proposal.refused')}
        </Notice>
      )}
      {isOpen && (
        <View style={styles.actions}>
          <Button label={t('common.save')} busy={status === 'saving'} onPress={() => void save(messageId, id)} />
          <Button
            kind="secondary"
            label={t('common.edit')}
            disabled={status === 'saving'}
            onPress={() => openSheet({ mode: 'add', draft: transaction, proposal: { messageId, proposalId: id } })}
          />
          <Button
            kind="quiet"
            label={t('chat.proposal.dismiss')}
            disabled={status === 'saving'}
            onPress={() => mark(messageId, id, 'dismissed')}
          />
        </View>
      )}
      {status === 'saved' && (
        <Notice kind="good" live>
          {t('chat.proposal.saved')}
        </Notice>
      )}
      {status === 'dismissed' && (
        <Text size="label" tone="dim">
          {t('chat.proposal.dismissed')}
        </Text>
      )}
      {status === 'unsure' && (
        <Notice kind="warning" live>
          {t('transactions.unsureSaved')}
        </Notice>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', maxWidth: 420 },
  head: { flexDirection: 'row', gap: space.md },
  text: { flex: 1, minWidth: 0 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
