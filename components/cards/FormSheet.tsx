import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { BottomSheet } from '@/components/BottomSheet';
import { useThemeColors } from '@/constants/theme';
import { useTranslation } from '@/lib/i18n';

interface FormSheetProps {
  visible: boolean;
  title: string;
  submitLabel: string;
  submitting: boolean;
  /** Shown above the buttons, e.g. when the server refused the request. */
  error?: string;
  isDark: boolean;
  onClose: () => void;
  onSubmit: () => void;
  children: React.ReactNode;
}

/** A form in the app's bottom sheet: title, scrolling fields, and buttons that stay in view. */
export function FormSheet({ visible, title, submitLabel, submitting, error, isDark, onClose, onSubmit, children }: FormSheetProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const { height } = useWindowDimensions();

  return (
    <BottomSheet visible={visible} onClose={onClose} isDark={isDark}>
      <Text role="heading" style={[styles.title, { color: c.ink }]}>{title}</Text>
      <ScrollView style={{ maxHeight: height * 0.6 }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {error && <Text role="alert" style={[styles.error, { color: c.neg }]}>{error}</Text>}
      <View style={styles.buttons}>
        <Pressable onPress={onClose} role="button" style={[styles.button, { backgroundColor: c.field }]}>
          <Text style={[styles.buttonText, { color: c.ink }]}>{t('common.cancel')}</Text>
        </Pressable>
        <Pressable
          onPress={onSubmit}
          disabled={submitting}
          role="button"
          aria-label={submitLabel}
          style={({ pressed }) => [styles.button, { backgroundColor: c.accent, opacity: pressed ? 0.8 : 1 }]}
        >
          {submitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={[styles.buttonText, { color: '#FFF' }]}>{submitLabel}</Text>
          )}
        </Pressable>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 17, fontFamily: 'InterSemiBold', letterSpacing: -0.3, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 8 },
  content: { paddingHorizontal: 18, paddingVertical: 8, gap: 14 },
  error: { fontSize: 13, fontFamily: 'InterMedium', paddingHorizontal: 18, paddingTop: 8 },
  buttons: { flexDirection: 'row', gap: 10, paddingHorizontal: 18, paddingVertical: 12 },
  button: { flex: 1, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 15, fontFamily: 'InterSemiBold' },
});
