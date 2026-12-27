import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeIn, FadeInRight } from 'react-native-reanimated';
import { subDays } from 'date-fns';

import { useThemeColors } from '@/constants/theme';
import { BottomSheet } from '@/components/BottomSheet';
import { CategoryBadge } from '@/components/CategoryBadge';
import { useDecimalInput } from '@/hooks/use-decimal-input';
import { useTranslation, useCategoryLabel } from '@/lib/i18n';
import type { CategoryKey } from '@/constants/categories';
import { ChoiceChips } from '@/components/cards/fields';
import type { CreditCard, SupportedCategory, TransactionDraft, TransactionType } from '@/types';

interface AddTransactionSheetProps {
  visible: boolean;
  isDark: boolean;
  supportedCategories: SupportedCategory[];
  /** The wallet's cards; with none, no card is asked for. */
  cards: CreditCard[];
  /** True while the create mutation is in flight; disables the submit button. */
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (draft: TransactionDraft) => void;
}

const DEFAULT_CATEGORY: CategoryKey = 'other';

/**
 * Bottom-sheet form for logging a transaction by hand (cash spending, or any
 * account not connected by email). Mirrors `TransactionActionsMenu`: a primary
 * form step plus a slide-in category picker behind one surface, reusing the
 * shared `BottomSheet` (spring-in, drag-to-dismiss, web dialog fallback).
 */
export function AddTransactionSheet({
  visible,
  isDark,
  supportedCategories,
  cards,
  submitting = false,
  onClose,
  onSubmit,
}: AddTransactionSheetProps) {
  const t = useThemeColors(isDark);
  const { t: tr } = useTranslation();
  const categoryLabel = useCategoryLabel();
  const sanitizeDecimal = useDecimalInput();
  const [view, setView] = useState<'form' | 'category'>('form');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('debit');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState<CategoryKey>(DEFAULT_CATEGORY);
  const [dateChoice, setDateChoice] = useState<'today' | 'yesterday'>('today');
  const [note, setNote] = useState('');
  const [cardId, setCardId] = useState<string | null>(null);

  // Reset to a clean form each time the sheet opens.
  useEffect(() => {
    if (visible) {
      setView('form');
      setAmount('');
      setType('debit');
      setMerchant('');
      setCategory(DEFAULT_CATEGORY);
      setDateChoice('today');
      setNote('');
      setCardId(null);
    }
  }, [visible]);

  const amountNum = parseFloat(amount);
  const valid = amountNum > 0 && merchant.trim().length > 0;
  const isIncome = type === 'credit';
  const selectedCat =
    supportedCategories.find((c) => c.key === category) ?? { key: category, label: category };

  const handleSubmit = () => {
    if (!valid || submitting) return;
    const date = dateChoice === 'today' ? new Date() : subDays(new Date(), 1);
    onSubmit({
      transactionDate: date.toISOString(),
      merchant: merchant.trim(),
      amount: isIncome ? amountNum : -amountNum,
      category,
      source: 'manual',
      note: note.trim() || undefined,
      isIncome,
      isFixedExpense: false,
      isRecurrent: false,
      creditCardId: cardId ?? undefined,
    });
  };

  const fieldBg = t.field;

  return (
    <BottomSheet visible={visible} onClose={onClose} isDark={isDark}>
      <View style={styles.headerRow}>
        {view !== 'form' && (
          <Pressable
            onPress={() => setView('form')}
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
          {view === 'category' ? tr('addTx.chooseCategory') : tr('addTx.newTransaction')}
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: t.hair }]} />

      {view === 'form' ? (
        <Animated.ScrollView
          key="form"
          entering={FadeIn.duration(160)}
          contentContainerStyle={styles.formWrap}
          keyboardShouldPersistTaps="handled"
        >
          {/* Amount */}
          <View style={styles.amountRow}>
            <Text style={[styles.currency, { color: t.dim }]}>$</Text>
            <TextInput
              style={[styles.amountInput, { color: isIncome ? t.pos : t.ink }]}
              value={amount}
              onChangeText={(v) => setAmount(sanitizeDecimal(v))}
              placeholder="0.00"
              placeholderTextColor={t.dim}
              keyboardType="decimal-pad"
              autoFocus
            />
          </View>

          {/* Expense / Income toggle */}
          <View style={[styles.segment, { backgroundColor: fieldBg }]}>
            {(['debit', 'credit'] as const).map((opt) => {
              const on = type === opt;
              const label = opt === 'debit' ? tr('addTx.expense') : tr('addTx.income');
              return (
                <Pressable
                  key={opt}
                  onPress={() => setType(opt)}
                  style={[styles.segmentBtn, on && { backgroundColor: t.card }]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: on ? (opt === 'credit' ? t.pos : t.ink) : t.dim },
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Merchant */}
          <TextInput
            style={[styles.field, { color: t.ink, backgroundColor: fieldBg }]}
            value={merchant}
            onChangeText={setMerchant}
            placeholder={tr('addTx.merchantPlaceholder')}
            placeholderTextColor={t.dim}
          />

          {/* Category */}
          <Pressable
            onPress={() => setView('category')}
            style={({ pressed }) => [styles.pickerRow, { backgroundColor: fieldBg }, pressed && styles.pressed]}
          >
            <CategoryBadge category={selectedCat.key} size={28} radius={8} dark={isDark} />
            <Text style={[styles.pickerLabel, { color: t.ink }]} numberOfLines={1}>
              {categoryLabel(selectedCat.key)}
            </Text>
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={t.dim} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M9 18l6-6-6-6" />
            </Svg>
          </Pressable>

          {/* Date */}
          <View style={styles.dateRow}>
            {(['today', 'yesterday'] as const).map((opt) => {
              const on = dateChoice === opt;
              return (
                <Pressable
                  key={opt}
                  onPress={() => setDateChoice(opt)}
                  style={[
                    styles.dateChip,
                    { borderColor: on ? t.accent : t.hair, backgroundColor: on ? t.accent : 'transparent' },
                  ]}
                >
                  <Text style={[styles.dateChipText, { color: on ? '#FFF' : t.ink }]}>
                    {opt === 'today' ? tr('common.today') : tr('common.yesterday')}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {cards.length > 0 && (
            <ChoiceChips
              label={tr('addTx.cardLabel')}
              options={cards.map((card) => ({ value: card.id, label: `${card.name} •${card.lastFour}` }))}
              value={cardId}
              // Pressing the chosen card again clears it: the choice is optional.
              onChange={(id) => setCardId(id === cardId ? null : id)}
              isDark={isDark}
            />
          )}

          {/* Note (optional) */}
          <TextInput
            style={[styles.field, { color: t.ink, backgroundColor: fieldBg }]}
            value={note}
            onChangeText={setNote}
            placeholder={tr('addTx.notePlaceholder')}
            placeholderTextColor={t.dim}
          />

          <Pressable
            onPress={handleSubmit}
            disabled={!valid || submitting}
            style={({ pressed }) => [
              styles.submitBtn,
              { backgroundColor: t.accent, opacity: !valid ? 0.4 : pressed ? 0.8 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={tr('transactions.addTransaction')}
          >
            {submitting ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={[styles.submitText, { color: '#FFF' }]}>{tr('transactions.addTransaction')}</Text>
            )}
          </Pressable>
        </Animated.ScrollView>
      ) : (
        <Animated.ScrollView
          key="category"
          entering={FadeInRight.duration(190)}
          style={styles.catScroll}
          contentContainerStyle={styles.catContent}
        >
          {supportedCategories.map((c) => {
            const selected = c.key === category;
            return (
              <Pressable
                key={c.key}
                onPress={() => {
                  setCategory(c.key);
                  setView('form');
                }}
                style={({ pressed }) => [
                  styles.catRow,
                  selected && { backgroundColor: fieldBg },
                  pressed && styles.pressed,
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
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 14, marginBottom: 4 },
  formWrap: { paddingHorizontal: 14, paddingTop: 8, paddingBottom: 14, gap: 12 },
  amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 4 },
  currency: { fontSize: 26, fontFamily: 'JetBrainsMonoMedium', marginTop: 4 },
  amountInput: {
    fontSize: 40,
    fontFamily: 'JetBrainsMonoMedium',
    letterSpacing: -1,
    minWidth: 120,
    textAlign: 'center',
    padding: 0,
  },
  segment: { flexDirection: 'row', borderRadius: 12, padding: 3 },
  segmentBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: 10 },
  segmentText: { fontSize: 14, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },
  field: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    fontFamily: 'Inter',
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  pickerLabel: { flex: 1, fontSize: 15, fontFamily: 'Inter' },
  pressed: { opacity: 0.6 },
  dateRow: { flexDirection: 'row', gap: 8 },
  dateChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 100,
    borderWidth: 0.5,
  },
  dateChipText: { fontSize: 13, fontFamily: 'InterMedium' },
  submitBtn: {
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  submitText: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },
  catScroll: { maxHeight: 380 },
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
});
