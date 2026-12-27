import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeIn, FadeInRight } from 'react-native-reanimated';

import { useThemeColors } from '@/constants/theme';
import { BottomSheet } from '@/components/BottomSheet';
import { CategoryBadge } from '@/components/CategoryBadge';
import { CardIcon, PinIcon, RepeatIcon, TrashIcon } from '@/components/icons';
import { isCardPayment } from '@/lib/card-figures';
import { fmt } from '@/components/primitives';
import { resolveCategoryKey } from '@/constants/categories';
import { useTranslation, useCategoryLabel } from '@/lib/i18n';
import type { CategoryKey } from '@/constants/categories';
import type { CreditCard, SupportedCategory, Transaction, TransactionType } from '@/types';

type ConvertOp = 'multiply' | 'divide';

interface TransactionActionsMenuProps {
  /** The row the menu acts on, or `null` when closed. */
  transaction: Transaction | null;
  supportedCategories: SupportedCategory[];
  /** The wallet's cards; with none, marking a card payment is not offered. */
  cards: CreditCard[];
  isDark: boolean;
  onClose: () => void;
  onChangeType: (id: string, type: TransactionType) => void;
  onChangeCategory: (id: string, category: CategoryKey) => void;
  onChangeNote: (id: string, note: string) => void;
  /** Sets a new (positive) magnitude for the amount; sign/direction is preserved. */
  onConvert: (id: string, amount: number) => void;
  /** Toggles the recurring fixed-expense flag; the backend propagates it to the group. */
  onToggleFixedExpense: (id: string, next: boolean) => void;
  /** Toggles the recurrent flag; the backend re-creates recurrent rows monthly. */
  onToggleRecurrent: (id: string, next: boolean) => void;
  /** Marks the expense as a payment to a card. */
  onMarkCardPayment: (id: string, cardId: string) => void;
  /** Clears the card and the payment mark. */
  onRemoveCard: (id: string) => void;
  onDelete: (id: string, merchant: string) => void;
}

/** Keeps only digits and a single decimal point for the conversion rate. */
function sanitizeRate(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  return parts.length === 1 ? parts[0] : `${parts[0]}.${parts.slice(1).join('')}`;
}

/**
 * Per-row "more options" sheet. Replaces the standalone delete button: it offers
 * an income/expense toggle, a category picker, and (last) delete. The category
 * picker is a second step within the same modal so the whole interaction lives
 * behind a single ⋮ affordance.
 */
export function TransactionActionsMenu({
  transaction,
  supportedCategories,
  cards,
  isDark,
  onClose,
  onChangeType,
  onChangeCategory,
  onChangeNote,
  onConvert,
  onToggleFixedExpense,
  onToggleRecurrent,
  onMarkCardPayment,
  onRemoveCard,
  onDelete,
}: TransactionActionsMenuProps) {
  const t = useThemeColors(isDark);
  const { t: tr } = useTranslation();
  const categoryLabel = useCategoryLabel();
  const [view, setView] = useState<'main' | 'category' | 'comment' | 'convert' | 'card'>('main');
  const [noteDraft, setNoteDraft] = useState('');
  const [convertRate, setConvertRate] = useState('');
  const [convertOp, setConvertOp] = useState<ConvertOp>('multiply');

  const visible = transaction !== null;
  const fieldBg = t.field;

  // Always reopen on the main step; never leak the previous row's category view.
  useEffect(() => {
    if (visible) setView('main');
  }, [visible, transaction?.id]);

  if (!transaction) return null;

  const isIncome = transaction.amount > 0;
  const currentKey = resolveCategoryKey(transaction.category);
  const hasNote = !!transaction.note?.trim();
  const isFixed = !!transaction.isFixedExpense;
  const isRecurrent = !!transaction.isRecurrent;
  const isPayment = isCardPayment(transaction);

  const handleToggleType = () => {
    onChangeType(transaction.id, isIncome ? 'debit' : 'credit');
    onClose();
  };

  const handleToggleFixedExpense = () => {
    onToggleFixedExpense(transaction.id, !isFixed);
    onClose();
  };

  const handleToggleRecurrent = () => {
    onToggleRecurrent(transaction.id, !isRecurrent);
    onClose();
  };

  const handlePickCategory = (key: CategoryKey) => {
    if (key !== currentKey) onChangeCategory(transaction.id, key);
    onClose();
  };

  const handleOpenComment = () => {
    setNoteDraft(transaction.note ?? '');
    setView('comment');
  };

  const handleSaveComment = () => {
    const next = noteDraft.trim();
    if (next !== (transaction.note ?? '').trim()) onChangeNote(transaction.id, next);
    onClose();
  };

  const handleOpenConvert = () => {
    setConvertRate('');
    setConvertOp('multiply');
    setView('convert');
  };

  // Conversion works on the magnitude; the sign (income/expense) is preserved.
  const currentMagnitude = Math.abs(transaction.amount);
  const rateNum = parseFloat(convertRate);
  const convertValid = rateNum > 0 && Number.isFinite(rateNum);
  const convertedMagnitude = convertValid
    ? convertOp === 'multiply'
      ? currentMagnitude * rateNum
      : currentMagnitude / rateNum
    : currentMagnitude;
  const previewAmount = (isIncome ? 1 : -1) * convertedMagnitude;

  const handleApplyConvert = () => {
    if (!convertValid) return;
    onConvert(transaction.id, Math.round(convertedMagnitude * 100) / 100);
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} isDark={isDark}>
          <View style={styles.headerRow}>
            {view !== 'main' && (
              <Pressable
                onPress={() => setView('main')}
                hitSlop={8}
                style={styles.backBtn}
                accessibilityLabel={tr('common.back')}
              >
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={t.ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M15 18l-6-6 6-6" />
                </Svg>
              </Pressable>
            )}
            <Text style={[styles.headerLabel, { color: t.dim }]} numberOfLines={1}>
              {view === 'category'
                ? tr('txActions.changeCategory')
                : view === 'comment'
                  ? hasNote ? tr('txActions.editComment') : tr('txActions.addComment')
                  : view === 'convert'
                    ? tr('txActions.convertAmount')
                    : view === 'card'
                      ? tr('txActions.chooseCard')
                      : transaction.merchant}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: t.hair }]} />

          {view === 'main' ? (
            <Animated.View key="main" entering={FadeIn.duration(160)}>
              {/* A card payment is neither, whichever way it is marked. */}
              {!isPayment && (
                <MenuRow
                  color={t.ink}
                  label={isIncome ? tr('txActions.markAsExpense') : tr('txActions.markAsIncome')}
                  onPress={handleToggleType}
                  icon={<SwapIcon color={t.ink} />}
                />
              )}
              <MenuRow
                color={t.ink}
                label={tr('txActions.changeCategory')}
                onPress={() => setView('category')}
                icon={<TagIcon color={t.ink} />}
                trailingChevron
                chevronColor={t.dim}
              />
              <MenuRow
                color={t.ink}
                label={hasNote ? tr('txActions.editComment') : tr('txActions.addComment')}
                onPress={handleOpenComment}
                icon={<CommentIcon color={t.ink} />}
                trailingChevron
                chevronColor={t.dim}
              />
              <MenuRow
                color={t.ink}
                label={tr('txActions.convertAmount')}
                onPress={handleOpenConvert}
                icon={<ConvertIcon color={t.ink} />}
                trailingChevron
                chevronColor={t.dim}
              />
              {/* A fixed expense is by definition an expense — not offered on income. */}
              {!isIncome && (
                <MenuRow
                  color={t.ink}
                  label={isFixed ? tr('txActions.unmarkFixed') : tr('txActions.markFixed')}
                  onPress={handleToggleFixedExpense}
                  icon={<PinIcon color={isFixed ? t.accent : t.ink} size={18} />}
                />
              )}
              <MenuRow
                color={t.ink}
                label={isRecurrent ? tr('txActions.unmarkRecurrent') : tr('txActions.markRecurrent')}
                onPress={handleToggleRecurrent}
                icon={<RepeatIcon color={isRecurrent ? t.accent : t.ink} size={18} />}
              />
              {!isIncome && !isPayment && cards.length > 0 && (
                <MenuRow
                  color={t.ink}
                  label={tr('txActions.markCardPayment')}
                  onPress={() => setView('card')}
                  icon={<CardIcon color={t.ink} size={18} />}
                  trailingChevron
                  chevronColor={t.dim}
                />
              )}
              {(isPayment || !!transaction.creditCardId) && (
                <MenuRow
                  color={t.ink}
                  label={isPayment ? tr('txActions.unmarkCardPayment') : tr('txActions.unlinkCard')}
                  onPress={() => {
                    onRemoveCard(transaction.id);
                    onClose();
                  }}
                  icon={<CardIcon color={t.accent} size={18} />}
                />
              )}
              <MenuRow
                color="#D25459"
                label={tr('txActions.delete')}
                destructive
                onPress={() => {
                  onClose();
                  onDelete(transaction.id, transaction.merchant);
                }}
                icon={<TrashIcon color="#D25459" size={18} />}
              />
            </Animated.View>
          ) : view === 'card' ? (
            <Animated.ScrollView
              key="card"
              entering={FadeInRight.duration(190)}
              style={styles.catScroll}
              contentContainerStyle={styles.catContent}
            >
              {cards.map((card) => (
                <MenuRow
                  key={card.id}
                  color={t.ink}
                  label={`${card.name} •${card.lastFour}`}
                  onPress={() => {
                    onMarkCardPayment(transaction.id, card.id);
                    onClose();
                  }}
                  icon={<CardIcon color={t.ink} size={18} />}
                />
              ))}
            </Animated.ScrollView>
          ) : view === 'comment' ? (
            <Animated.View key="comment" entering={FadeInRight.duration(190)} style={styles.commentWrap}>
              <TextInput
                style={[
                  styles.commentInput,
                  { color: t.ink, backgroundColor: t.field },
                ]}
                value={noteDraft}
                onChangeText={setNoteDraft}
                placeholder={tr('txActions.commentPlaceholder')}
                placeholderTextColor={t.dim}
                multiline
                autoFocus
                textAlignVertical="top"
              />
              <Pressable
                onPress={handleSaveComment}
                style={({ pressed }) => [
                  styles.saveBtn,
                  { backgroundColor: t.accent },
                  pressed && styles.rowPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={tr('txActions.saveComment')}
              >
                <Text style={[styles.saveBtnText, { color: '#FFF' }]}>{tr('common.save')}</Text>
              </Pressable>
            </Animated.View>
          ) : view === 'convert' ? (
            <Animated.View key="convert" entering={FadeInRight.duration(190)} style={styles.convertWrap}>
              <View style={styles.convertCurrentRow}>
                <Text style={[styles.convertMetaLabel, { color: t.dim }]}>{tr('txActions.current')}</Text>
                <Text style={[styles.convertCurrentAmt, { color: t.ink }]} numberOfLines={1}>
                  {fmt(transaction.amount, { sign: isIncome })}
                </Text>
              </View>

              <View style={[styles.opSegment, { backgroundColor: fieldBg }]}>
                {(['multiply', 'divide'] as const).map((op) => {
                  const on = convertOp === op;
                  return (
                    <Pressable
                      key={op}
                      onPress={() => setConvertOp(op)}
                      style={[styles.opBtn, on && { backgroundColor: t.card }]}
                    >
                      <Text style={[styles.opText, { color: on ? t.ink : t.dim }]}>
                        {op === 'multiply' ? tr('txActions.multiply') : tr('txActions.divide')}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <TextInput
                style={[styles.rateInput, { color: t.ink, backgroundColor: fieldBg }]}
                value={convertRate}
                onChangeText={(v) => setConvertRate(sanitizeRate(v))}
                placeholder={tr('txActions.ratePlaceholder')}
                placeholderTextColor={t.dim}
                keyboardType="decimal-pad"
                autoFocus
              />

              <View style={styles.convertPreviewRow}>
                <Text style={[styles.convertMetaLabel, { color: t.dim }]}>{tr('txActions.result')}</Text>
                <Text style={[styles.convertResultAmt, { color: convertValid ? t.accent : t.dim }]} numberOfLines={1}>
                  {convertValid ? fmt(previewAmount, { sign: isIncome }) : '—'}
                </Text>
              </View>

              <Pressable
                onPress={handleApplyConvert}
                disabled={!convertValid}
                style={({ pressed }) => [
                  styles.saveBtn,
                  { backgroundColor: t.accent, opacity: !convertValid ? 0.4 : pressed ? 0.8 : 1 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={tr('txActions.convertAmount')}
              >
                <Text style={[styles.saveBtnText, { color: '#FFF' }]}>{tr('txActions.convert')}</Text>
              </Pressable>
            </Animated.View>
          ) : (
            <Animated.ScrollView
              key="category"
              entering={FadeInRight.duration(190)}
              style={styles.catScroll}
              contentContainerStyle={styles.catContent}
            >
              {supportedCategories.map((c) => {
                const selected = c.key === currentKey;
                return (
                  <Pressable
                    key={c.key}
                    onPress={() => handlePickCategory(c.key)}
                    style={({ pressed }) => [
                      styles.catRow,
                      selected && { backgroundColor: t.field },
                      pressed && styles.rowPressed,
                    ]}
                  >
                    <CategoryBadge category={c.key} size={32} radius={9} dark={isDark} />
                    <Text style={[styles.catLabel, { color: t.ink }]} numberOfLines={1}>
                      {categoryLabel(c.key)}
                    </Text>
                    {selected && (
                      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                        <Path d="M20 6L9 17l-5-5" />
                      </Svg>
                    )}
                  </Pressable>
                );
              })}
            </Animated.ScrollView>
          )}
    </BottomSheet>
  );
}

interface MenuRowProps {
  label: string;
  color: string;
  icon: React.ReactNode;
  onPress: () => void;
  destructive?: boolean;
  trailingChevron?: boolean;
  chevronColor?: string;
}

function MenuRow({ label, color, icon, onPress, trailingChevron, chevronColor }: MenuRowProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      {icon}
      <Text style={[styles.rowLabel, { color }]}>{label}</Text>
      {trailingChevron && (
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={chevronColor ?? color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M9 18l6-6-6-6" />
        </Svg>
      )}
    </Pressable>
  );
}

function SwapIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M7 10l-3 3 3 3" />
      <Path d="M4 13h12" />
      <Path d="M17 14l3-3-3-3" />
      <Path d="M20 11H8" />
    </Svg>
  );
}

function TagIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <Path d="M7 7h.01" />
    </Svg>
  );
}

function CommentIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </Svg>
  );
}

function ConvertIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M4 8h13l-3.5-3.5" />
      <Path d="M20 16H7l3.5 3.5" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn: { padding: 2, marginLeft: -2 },
  headerLabel: { flex: 1, fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.6 },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 14, marginBottom: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  rowPressed: { opacity: 0.6 },
  rowLabel: { flex: 1, fontSize: 15, fontFamily: 'Inter' },
  catScroll: { maxHeight: 340 },
  catContent: { paddingVertical: 4 },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginHorizontal: 6,
    borderRadius: 10,
  },
  catLabel: { flex: 1, fontSize: 15, fontFamily: 'Inter' },
  commentWrap: { paddingHorizontal: 14, paddingTop: 8, paddingBottom: 14, gap: 12 },
  convertWrap: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 14, gap: 12 },
  convertCurrentRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  convertPreviewRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  convertMetaLabel: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.6 },
  convertCurrentAmt: { fontSize: 20, fontFamily: 'JetBrainsMonoMedium', letterSpacing: -0.5, flexShrink: 1, textAlign: 'right' },
  convertResultAmt: { fontSize: 24, fontFamily: 'JetBrainsMonoMedium', letterSpacing: -0.5, flexShrink: 1, textAlign: 'right' },
  opSegment: { flexDirection: 'row', borderRadius: 12, padding: 3 },
  opBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: 10 },
  opText: { fontSize: 14, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },
  rateInput: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: 'Inter',
  },
  commentInput: {
    minHeight: 96,
    maxHeight: 180,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: 'Inter',
    lineHeight: 21,
  },
  saveBtn: {
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },
});
