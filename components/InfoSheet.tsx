import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useThemeColors } from '@/constants/theme';
import { useTranslation } from '@/lib/i18n';
import { BottomSheet } from '@/components/BottomSheet';
import { InfoIcon } from '@/components/icons';

/**
 * Optional callout below the body. `value` (e.g. a dynamic figure) is rendered
 * inline between `lead` and `rest`, emphasised in `valueColor`.
 */
export interface InfoFooter {
  lead: string;
  value?: string;
  valueColor?: string;
  rest?: string;
}

export interface InfoContent {
  title: string;
  body: string;
  footer?: InfoFooter;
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
  const c = useThemeColors(isDark);
  const { t } = useTranslation();

  return (
    <BottomSheet visible={content !== null} onClose={onClose} isDark={isDark}>
      {content && (
        <View style={styles.wrap}>
          <View style={styles.header}>
            <View style={[styles.iconCircle, { backgroundColor: c.field }]}>
              <InfoIcon color={c.accent} size={22} />
            </View>
            <Text style={[styles.title, { color: c.ink }]}>{content.title}</Text>
          </View>

          <Text style={[styles.body, { color: c.dim }]}>{content.body}</Text>

          {content.footer && (
            <View style={[styles.footer, { backgroundColor: c.accentTint }]}>
              <Text style={[styles.footerText, { color: c.ink }]}>
                {content.footer.lead}
                {content.footer.value != null && (
                  <Text style={{ color: content.footer.valueColor ?? c.ink }}>{content.footer.value}</Text>
                )}
                {content.footer.rest}
              </Text>
            </View>
          )}

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [styles.button, { backgroundColor: c.accent, opacity: pressed ? 0.85 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel={t('common.gotIt')}
          >
            <Text style={[styles.buttonText, { color: '#FFF' }]}>{t('common.gotIt')}</Text>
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
  footer: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 },
  footerText: { fontSize: 15, fontFamily: 'InterSemiBold', lineHeight: 21, letterSpacing: -0.1 },
  button: {
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  buttonText: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },
});
