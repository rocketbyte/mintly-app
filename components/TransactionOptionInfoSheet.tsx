import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useThemeColors } from '@/constants/theme';
import { BottomSheet } from '@/components/BottomSheet';
import { InfoIcon } from '@/components/icons';
import {
  TRANSACTION_EXPLANATIONS,
  type ExplanationKey,
} from '@/constants/transaction-explanations';

interface TransactionOptionInfoSheetProps {
  /** The option to explain, or `null` when hidden. */
  optionKey: ExplanationKey | null;
  isDark: boolean;
  onClose: () => void;
}

/**
 * A friendly, one-time explanation of what a transaction option does. Shown after
 * the user applies an option (see `transactions.tsx`), gated to once-per-session
 * by the store. Reuses the BottomSheet for a consistent native feel.
 */
export function TransactionOptionInfoSheet({
  optionKey,
  isDark,
  onClose,
}: TransactionOptionInfoSheetProps) {
  const t = useThemeColors(isDark);
  const explanation = optionKey ? TRANSACTION_EXPLANATIONS[optionKey] : null;

  return (
    <BottomSheet visible={explanation !== null} onClose={onClose} isDark={isDark}>
      {explanation && (
        <View style={styles.wrap}>
          <View style={styles.header}>
            <View style={[styles.iconCircle, { backgroundColor: isDark ? 'rgba(245,241,232,0.06)' : '#F2EDE4' }]}>
              <InfoIcon color={t.accent} size={22} />
            </View>
            <Text style={[styles.title, { color: t.ink }]}>{explanation.title}</Text>
          </View>

          <Text style={[styles.body, { color: t.dim }]}>{explanation.body}</Text>

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [styles.button, { backgroundColor: t.ink, opacity: pressed ? 0.85 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Got it"
          >
            <Text style={[styles.buttonText, { color: t.card }]}>Got it</Text>
          </Pressable>
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 18, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 18, fontFamily: 'InterBold', letterSpacing: -0.4 },
  body: { fontSize: 15, fontFamily: 'Inter', lineHeight: 22 },
  button: {
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  buttonText: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },
});
