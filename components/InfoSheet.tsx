import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useThemeColors } from '@/constants/theme';
import { BottomSheet } from '@/components/BottomSheet';
import { InfoIcon } from '@/components/icons';

export interface InfoContent {
  title: string;
  body: string;
}

interface InfoSheetProps {
  /** The content to explain, or `null` when hidden. */
  content: InfoContent | null;
  isDark: boolean;
  onClose: () => void;
}

/**
 * A reusable, friendly information bottom-sheet: an info icon, a title, body
 * copy, and a "Got it" button. Used for both transaction-option explanations and
 * dashboard stat explanations.
 */
export function InfoSheet({ content, isDark, onClose }: InfoSheetProps) {
  const t = useThemeColors(isDark);

  return (
    <BottomSheet visible={content !== null} onClose={onClose} isDark={isDark}>
      {content && (
        <View style={styles.wrap}>
          <View style={styles.header}>
            <View style={[styles.iconCircle, { backgroundColor: isDark ? 'rgba(245,241,232,0.06)' : '#F2EDE4' }]}>
              <InfoIcon color={t.accent} size={22} />
            </View>
            <Text style={[styles.title, { color: t.ink }]}>{content.title}</Text>
          </View>

          <Text style={[styles.body, { color: t.dim }]}>{content.body}</Text>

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
