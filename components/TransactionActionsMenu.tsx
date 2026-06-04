import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
  onDelete,
}: TransactionActionsMenuProps) {
  const t = useThemeColors(isDark);
  const [view, setView] = useState<'main' | 'category'>('main');

  const visible = transaction !== null;

  // Always reopen on the main step; never leak the previous row's category view.
  useEffect(() => {
    if (visible) setView('main');
  }, [visible, transaction?.id]);

  if (!transaction) return null;

  const isIncome = transaction.amount > 0;
  const currentKey = resolveCategoryKey(transaction.category);

  const handleToggleType = () => {
    onChangeType(transaction.id, isIncome ? 'debit' : 'credit');
    onClose();
  };

  const handlePickCategory = (key: CategoryKey) => {
    if (key !== currentKey) onChangeCategory(transaction.id, key);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[styles.sheet, { backgroundColor: t.card, borderColor: t.hair }]}
        >
          <View style={styles.headerRow}>
            {view === 'category' && (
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
              {view === 'category' ? 'Change category' : transaction.merchant}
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

const styles = StyleSheet.create({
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
});
