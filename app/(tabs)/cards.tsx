import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { RefreshableScrollView } from '@/components/AppRefreshControl';
import { CardFormSheet, type CardFormTarget } from '@/components/cards/CardFormSheet';
import { CardVisual } from '@/components/cards/CardVisual';
import { LoanFormSheet, type LoanFormTarget } from '@/components/cards/LoanFormSheet';
import { PaymentPlanner } from '@/components/cards/PaymentPlanner';
import { fmt } from '@/components/primitives';
import { useThemeColors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useCreditCards, useDeleteCreditCard, useSaveCreditCard } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useWalletContext } from '@/hooks/use-wallets';
import { paymentOptions } from '@/lib/card-figures';
import { confirmDestructive } from '@/lib/confirm';
import { useTranslation } from '@/lib/i18n';
import { toIsoDate } from '@/lib/period';
import { useAppStore } from '@/store';
import type { CreditCard } from '@/types';

export default function CardsScreen() {
  const isDark = useAppStore((s) => s.isDark);
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const { isDesktop } = useBreakpoint();
  const { activeWallet, isReadOnly } = useWalletContext();
  // Until the wallet is known to be the user's own, offer nothing that changes it.
  const canEdit = activeWallet?.role === 'owner';

  const cardsQuery = useCreditCards();
  const cards = cardsQuery.data;
  // The selected card lives in the URL, so refresh, back and shared links keep it.
  const params = useLocalSearchParams<{ card?: string }>();
  const card = cards?.find((item) => item.id === params.card) ?? cards?.[0];

  const [form, setForm] = useState<CardFormTarget | null>(null);

  let content: React.ReactNode;
  if (!cards) {
    content = cardsQuery.isError ? (
      <View style={styles.empty}>
        <Text style={[styles.body, { color: c.dim }]}>{t('cards.loadError')}</Text>
        <TextButton label={t('common.retry')} color={c.accent} onPress={() => void cardsQuery.refetch()} />
      </View>
    ) : (
      <ActivityIndicator color={c.accent} style={styles.empty} />
    );
  } else if (!card) {
    content = (
      <View style={styles.empty}>
        <Text style={[styles.emptyTitle, { color: c.ink }]}>{t('cards.emptyTitle')}</Text>
        <Text style={[styles.body, styles.centered, { color: c.dim }]}>
          {isReadOnly ? t('cards.emptyReadOnly') : t('cards.emptyBody')}
        </Text>
      </View>
    );
  } else {
    content = (
      <>
        {cards.length > 1 && (
          <CardPicker cards={cards} selected={card} isDark={isDark} onSelect={(id) => router.setParams({ card: id })} />
        )}
        <AmountDue card={card} isDark={isDark} />
        <CardVisual card={card} />
        {/* Keyed so a choice or message about one card never shows on another. */}
        <CardDetails key={card.id} card={card} canEdit={canEdit} isDark={isDark} onEdit={setForm} />
      </>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={[]}>
      <View style={styles.navBar}>
        <View style={styles.navSide}>
          {/* The desktop sidebar already leads everywhere. */}
          {!isDesktop && (
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)' as never))}
              role="button"
              aria-label={t('common.back')}
              hitSlop={10}
              style={styles.back}
            >
              <Svg width={22} height={22} viewBox="0 0 24 24">
                <Path d="m15 18-6-6 6-6" stroke={c.accent} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </Pressable>
          )}
          <Text role="heading" style={[styles.navTitle, { color: c.ink }]}>{t('cards.title')}</Text>
        </View>
        {canEdit && cards && <TextButton label={t('cards.add')} color={c.accent} onPress={() => setForm({ mode: 'new' })} />}
      </View>

      <RefreshableScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>{content}</View>
      </RefreshableScrollView>

      {canEdit && (
        <CardFormSheet
          target={form}
          isDark={isDark}
          onClose={() => setForm(null)}
          onSaved={(saved) => {
            setForm(null);
            router.setParams({ card: saved.id });
          }}
        />
      )}
    </SafeAreaView>
  );
}

interface CardPickerProps {
  cards: CreditCard[];
  selected: CreditCard;
  isDark: boolean;
  onSelect: (id: string) => void;
}

function CardPicker({ cards, selected, isDark, onSelect }: CardPickerProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.picker}>
      <View role="radiogroup" aria-label={t('cards.chooseCard')} style={styles.pickerRow}>
        {cards.map((item) => {
          const on = item.id === selected.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => onSelect(item.id)}
              role="radio"
              aria-checked={on}
              aria-label={t('cards.cardLabel', { name: item.name, lastFour: item.lastFour })}
              style={[styles.pickerItem, { borderColor: on ? c.accent : c.hair, backgroundColor: on ? c.accentTint : c.card }]}
            >
              <Text style={[styles.pickerName, { color: c.ink }]} numberOfLines={1}>{item.name}</Text>
              <Text style={[styles.pickerDigits, { color: c.dim }]}>•{item.lastFour}</Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

/** The first thing the screen answers: how much, and by when. */
function AmountDue({ card, isDark }: { card: CreditCard; isDark: boolean }) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const { statement, expectedCharges } = card.status;

  if (statement.remaining.total <= 0) {
    return (
      <View>
        <Text style={[styles.dueDate, { color: c.ink }]}>{t('cards.nothingDue')}</Text>
        <Text style={[styles.body, { color: c.dim }]}>
          {t('cards.nothingDueBody', { date: dayLabel(statement.nextClosingDate) })}
        </Text>
      </View>
    );
  }
  const isPast = statement.dueDate < toIsoDate(new Date());
  return (
    <View>
      <Text style={[styles.label, { color: c.dim }]}>{t('cards.toPay')}</Text>
      <Text style={[styles.amount, { color: c.ink }]} numberOfLines={1} adjustsFontSizeToFit>
        {fmt(statement.remaining.total)}
      </Text>
      <Text style={[styles.dueDate, { color: statement.isOverdue ? c.neg : c.ink }]}>
        {t(isPast ? 'cards.wasDue' : 'cards.due', { date: dayLabel(statement.dueDate) })}
      </Text>
      {statement.isOverdue && <Text style={[styles.body, { color: c.neg }]}>{t('cards.pastDue')}</Text>}
      {expectedCharges.interest > 0 && (
        <Text style={[styles.body, { color: c.dim }]}>{t('cards.interestIfUnpaid', { amount: fmt(expectedCharges.interest) })}</Text>
      )}
    </View>
  );
}

interface CardDetailsProps {
  card: CreditCard;
  canEdit: boolean;
  isDark: boolean;
  onEdit: (target: CardFormTarget) => void;
}

/** The payment decision first; terms and loans follow. */
function CardDetails({ card, canEdit, isDark, onEdit }: CardDetailsProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const save = useSaveCreditCard();
  const remove = useDeleteCreditCard();
  const [loanForm, setLoanForm] = useState<LoanFormTarget | null>(null);

  const { statement, balance, availableCredit, overLimit, loans } = card.status;
  const section = [styles.section, { backgroundColor: c.card }];

  const confirmDelete = () =>
    confirmDestructive(
      t('cards.deleteConfirm', { name: card.name }),
      t('common.delete'),
      t('common.cancel'),
      () => remove.mutate(card.id),
    );
  const confirmDeleteLoan = (index: number) =>
    confirmDestructive(t('cards.deleteLoanConfirm'), t('common.delete'), t('common.cancel'), () =>
      save.mutate({ id: card.id, updates: { loans: card.loans.filter((_, i) => i !== index) } }),
    );

  const facts: [string, string][] = [
    balance.total < 0
      ? [t('cards.creditToday'), fmt(-balance.total)]
      : [t('cards.owedToday'), fmt(balance.total)],
    [t('cards.available'), fmt(availableCredit)],
    [t('cards.limit'), fmt(card.creditLimit)],
    [t('cards.rate'), t('cards.ratePerYear', { rate: card.annualInterestRate })],
    [t('cards.statementClosed'), dayLabel(statement.closingDate)],
    [t('cards.statementAmount'), fmt(statement.fullAmount)],
    [t('cards.paidSince'), fmt(statement.paid)],
    [t('cards.nextCloses'), dayLabel(statement.nextClosingDate)],
  ];

  return (
    <>
      {(canEdit || card.balance || statement.isEstimated || overLimit.excess > 0 || paymentOptions(card.status).canPay) && (
        <View style={section}>
          <View style={styles.estimate}>
            {card.balance ? (
              <Text style={[styles.body, { color: c.dim }]}>
                {t('cards.fromBalance', { date: dayLabel(toIsoDate(new Date(card.balance.asOf))) })}
                {!card.balance.isStatementKnown && ` ${t('cards.fromBalanceOnly')}`}
              </Text>
            ) : (
              statement.isEstimated && (
                <Text style={[styles.body, { color: c.dim }]}>
                  {t('cards.estimated', { date: dayLabel(card.statement.closingDate) })}
                </Text>
              )
            )}
            {canEdit && (
              <TextButton label={t('cards.updateBalance')} color={c.accent} onPress={() => onEdit({ mode: 'balance', card })} />
            )}
          </View>

          {overLimit.excess > 0 && (
            <View style={[styles.overLimit, { backgroundColor: c.negBg }]}>
              <Text style={[styles.overLimitTitle, { color: c.neg }]}>
                {t('cards.overLimit', { amount: fmt(overLimit.excess) })}
              </Text>
              <Text style={[styles.body, { color: c.ink }]}>
                {t('cards.overLimitBody', { amount: fmt(overLimit.paymentToLimit), limit: fmt(card.creditLimit) })}
                {overLimit.feeToDate > 0 && ` ${t('cards.overLimitFee', { amount: fmt(overLimit.feeToDate) })}`}
              </Text>
            </View>
          )}

          <PaymentPlanner card={card} canRecord={canEdit} isDark={isDark} />
        </View>
      )}

      <View style={section}>
        <Text style={[styles.label, { color: c.dim }]}>{t('cards.details')}</Text>
        {facts.map(([label, value]) => (
          <View key={label} style={styles.fact}>
            <Text style={[styles.factLabel, { color: c.dim }]}>{label}</Text>
            <Text style={[styles.factValue, { color: c.ink }]}>{value}</Text>
          </View>
        ))}
      </View>

      {(card.loans.length > 0 || canEdit) && (
        <View style={section}>
          <Text style={[styles.label, { color: c.dim }]}>{t('cards.loans')}</Text>
          {card.loans.map((loan, index) => {
            const { paymentsBilled, outstanding, nextInstalment } = loans[index];
            return (
              <View key={index} style={styles.loan}>
                <Text style={[styles.loanName, { color: c.ink }]} numberOfLines={2}>{loan.name ?? t('cards.loan')}</Text>
                <Text style={[styles.body, { color: c.dim }]}>
                  {t('cards.loanProgress', { billed: paymentsBilled, payments: loan.payments, outstanding: fmt(outstanding) })}
                </Text>
                {nextInstalment && (
                  <Text style={[styles.body, { color: c.dim }]}>
                    {t('cards.loanNext', { amount: fmt(nextInstalment.principal + nextInstalment.interest) })}
                  </Text>
                )}
                {canEdit && (
                  <View style={styles.actions}>
                    <TextButton label={t('cards.editLoan')} color={c.accent} onPress={() => setLoanForm({ card, index })} />
                    <TextButton label={t('cards.deleteLoan')} color={c.dim} onPress={() => confirmDeleteLoan(index)} />
                  </View>
                )}
              </View>
            );
          })}
          {canEdit && <TextButton label={t('cards.addLoan')} color={c.accent} onPress={() => setLoanForm({ card, index: null })} />}
        </View>
      )}

      {canEdit && (
        <View style={styles.actions}>
          <TextButton label={t('cards.edit')} color={c.accent} onPress={() => onEdit({ mode: 'edit', card })} />
          <TextButton label={t('cards.delete')} color={c.dim} onPress={confirmDelete} />
        </View>
      )}
      {(save.isError || remove.isError) && (
        <Text role="alert" style={[styles.body, { color: c.ink }]}>{t('cards.actionError')}</Text>
      )}

      {canEdit && <LoanFormSheet target={loanForm} isDark={isDark} onClose={() => setLoanForm(null)} />}
    </>
  );
}

function TextButton({ label, color, onPress }: { label: string; color: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} role="button" hitSlop={6} style={({ pressed }) => [styles.textButton, { opacity: pressed ? 0.6 : 1 }]}>
      <Text style={[styles.textButtonLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  navBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, paddingVertical: 8, minHeight: 48 },
  navSide: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  navTitle: { fontSize: 16, fontFamily: 'InterSemiBold' },
  content: { padding: 16, paddingBottom: 48 },
  inner: { width: '100%', maxWidth: 600, alignSelf: 'center', gap: 14 },
  empty: { paddingVertical: 64, alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 17, fontFamily: 'InterSemiBold' },
  centered: { textAlign: 'center', maxWidth: 320 },

  picker: { flexGrow: 0 },
  pickerRow: { flexDirection: 'row', gap: 8 },
  pickerItem: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, paddingHorizontal: 14, borderRadius: 100, borderWidth: 1, maxWidth: 220 },
  pickerName: { fontSize: 13, fontFamily: 'InterMedium', flexShrink: 1 },
  pickerDigits: { fontSize: 12, fontFamily: 'JetBrainsMono' },

  section: { borderRadius: 16, padding: 18, gap: 14 },
  label: { fontSize: 13, fontFamily: 'InterMedium' },
  amount: { fontSize: 40, fontFamily: 'InterBold', letterSpacing: -1.4, lineHeight: 48 },
  dueDate: { fontSize: 17, fontFamily: 'InterSemiBold', letterSpacing: -0.3 },
  body: { fontSize: 14, fontFamily: 'Inter', lineHeight: 20 },
  estimate: { gap: 2 },
  overLimit: { borderRadius: 12, padding: 14, gap: 4 },
  overLimitTitle: { fontSize: 15, fontFamily: 'InterSemiBold' },
  fact: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
  factLabel: { fontSize: 14, fontFamily: 'Inter', flexShrink: 1 },
  factValue: { fontSize: 14, fontFamily: 'InterMedium', textAlign: 'right' },
  loan: { gap: 2 },
  loanName: { fontSize: 15, fontFamily: 'InterSemiBold' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  textButton: { minHeight: 32, justifyContent: 'center', alignSelf: 'flex-start' },
  textButtonLabel: { fontSize: 14, fontFamily: 'InterSemiBold' },
});
