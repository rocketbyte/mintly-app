import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useThemeColors } from '@/constants/theme';
import { CategoryBadge } from '@/components/CategoryBadge';
import { TrashIcon } from '@/components/icons';
import { resolveCategoryKey } from '@/constants/categories';
import type { CategoryKey } from '@/constants/categories';
import type { SupportedCategory, Transaction, TransactionType } from '@/types';

interface TransactionActionsMenuProps {
  /** The row the menu acts on, or `null` when closed. */
  transaction: Transaction | null;
  supportedCategories: SupportedCategory[];
  isDark: boolean;
  onClose: () => void;
  onChangeType: (id: string, type: TransactionType) => void;
  onChangeCategory: (id: string, category: CategoryKey) => void;
  onChangeNote: (id: string, note: string) => void;
  onDelete: (id: string, merchant: string) => void;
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
  isDark,
  onClose,
  onChangeType,
  onChangeCategory,
  onChangeNote,
  onDelete,
}: TransactionActionsMenuProps) {
  const t = useThemeColors(isDark);
  const [view, setView] = useState<'main' | 'category' | 'comment'>('main');
  const [noteDraft, setNoteDraft] = useState('');

  const visible = transaction !== null;

  // Always reopen on the main step; never leak the previous row's category view.
  useEffect(() => {
    if (visible) setView('main');
  }, [visible, transaction?.id]);

  if (!transaction) return null;

  const isIncome = transaction.amount > 0;
  const currentKey = resolveCategoryKey(transaction.category);
  const hasNote = !!transaction.note?.trim();

  const handleToggleType = () => {
    onChangeType(transaction.id, isIncome ? 'debit' : 'credit');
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

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[styles.sheet, { backgroundColor: t.card, borderColor: t.hair }]}
        >
          <View style={styles.headerRow}>
            {view !== 'main' && (
              <Pressable
                onPress={() => setView('main')}
                hitSlop={8}
                style={styles.backBtn}
                accessibilityLabel="Back"
              >
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={t.ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M15 18l-6-6 6-6" />
                </Svg>
              </Pressable>
            )}
            <Text style={[styles.headerLabel, { color: t.dim }]} numberOfLines={1}>
              {view === 'category'
                ? 'Change category'
                : view === 'comment'
                  ? hasNote ? 'Edit comment' : 'Add comment'
                  : transaction.merchant}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: t.hair }]} />

          {view === 'main' ? (
            <View>
              <MenuRow
                color={t.ink}
                label={isIncome ? 'Mark as expense' : 'Mark as income'}
                onPress={handleToggleType}
                icon={<SwapIcon color={t.ink} />}
              />
              <MenuRow
                color={t.ink}
                label="Change category"
                onPress={() => setView('category')}
                icon={<TagIcon color={t.ink} />}
                trailingChevron
                chevronColor={t.dim}
              />
              <MenuRow
                color={t.ink}
                label={hasNote ? 'Edit comment' : 'Add comment'}
                onPress={handleOpenComment}
                icon={<CommentIcon color={t.ink} />}
                trailingChevron
                chevronColor={t.dim}
              />
              <MenuRow
                color="#9A5C5C"
                label="Delete"
                destructive
                onPress={() => {
                  onClose();
                  onDelete(transaction.id, transaction.merchant);
                }}
                icon={<TrashIcon color="#9A5C5C" size={18} />}
              />
            </View>
          ) : view === 'comment' ? (
            <View style={styles.commentWrap}>
              <TextInput
                style={[
                  styles.commentInput,
                  { color: t.ink, backgroundColor: isDark ? 'rgba(245,241,232,0.06)' : '#F2EDE4' },
                ]}
                value={noteDraft}
                onChangeText={setNoteDraft}
                placeholder="Add a comment for this transaction…"
                placeholderTextColor={t.dim}
                multiline
                autoFocus
                textAlignVertical="top"
              />
              <Pressable
                onPress={handleSaveComment}
                style={({ pressed }) => [
                  styles.saveBtn,
                  { backgroundColor: t.ink },
                  pressed && styles.rowPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Save comment"
              >
                <Text style={[styles.saveBtnText, { color: t.card }]}>Save</Text>
              </Pressable>
            </View>
          ) : (
            <ScrollView style={styles.catScroll} contentContainerStyle={styles.catContent}>
              {supportedCategories.map((c) => {
                const selected = c.key === currentKey;
                return (
                  <Pressable
                    key={c.key}
                    onPress={() => handlePickCategory(c.key)}
                    style={({ pressed }) => [
                      styles.catRow,
                      selected && { backgroundColor: isDark ? 'rgba(245,241,232,0.06)' : '#F2EDE4' },
                      pressed && styles.rowPressed,
                    ]}
                  >
                    <CategoryBadge category={c.key} size={32} radius={9} />
                    <Text style={[styles.catLabel, { color: t.ink }]} numberOfLines={1}>
                      {c.label}
                    </Text>
                    {selected && (
                      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                        <Path d="M20 6L9 17l-5-5" />
                      </Svg>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </Pressable>
      </Pressable>
      </KeyboardAvoidingView>
    </Modal>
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

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  sheet: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 6,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
  },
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
