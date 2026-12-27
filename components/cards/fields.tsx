import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { useThemeColors } from '@/constants/theme';

interface FormFieldProps extends Pick<TextInputProps, 'value' | 'onChangeText' | 'placeholder' | 'keyboardType' | 'maxLength' | 'autoCapitalize'> {
  label: string;
  help?: string;
  error?: string;
  isDark: boolean;
}

/** A labelled text input with room for a hint and a validation message. */
export function FormField({ label, help, error, isDark, ...input }: FormFieldProps) {
  const c = useThemeColors(isDark);
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: c.ink }]}>{label}</Text>
      <TextInput
        {...input}
        aria-label={label}
        accessibilityHint={error ?? help}
        placeholderTextColor={c.dim}
        // Card details must not end up in a browser's saved form data.
        autoComplete="off"
        style={[styles.input, { color: c.ink, backgroundColor: c.field, borderColor: error ? c.neg : 'transparent' }]}
      />
      {error ? (
        <Text role="alert" style={[styles.note, { color: c.neg }]}>{error}</Text>
      ) : help ? (
        <Text style={[styles.note, { color: c.dim }]}>{help}</Text>
      ) : null}
    </View>
  );
}

export interface Choice<T> {
  value: T;
  label: string;
}

interface ChoiceChipsProps<T> {
  label: string;
  /** The label is already on screen, or the group speaks for itself. */
  hideLabel?: boolean;
  options: Choice<T>[];
  value: T | null;
  onChange: (value: T) => void;
  isDark: boolean;
}

/** One choice out of a few, as chips. */
export function ChoiceChips<T extends string>({ label, hideLabel, options, value, onChange, isDark }: ChoiceChipsProps<T>) {
  const c = useThemeColors(isDark);
  return (
    <View style={styles.field}>
      {!hideLabel && <Text style={[styles.label, { color: c.ink }]}>{label}</Text>}
      <View style={styles.chips} role="radiogroup" aria-label={label}>
        {options.map((option) => {
          const on = option.value === value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              role="radio"
              aria-checked={on}
              aria-label={option.label}
              style={({ pressed }) => [
                styles.chip,
                { borderColor: on ? c.accent : c.hair, backgroundColor: on ? c.accent : 'transparent', opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text style={[styles.chipText, { color: on ? '#FFF' : c.ink }]} numberOfLines={1}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontSize: 13, fontFamily: 'InterMedium' },
  input: { height: 46, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 16, fontFamily: 'Inter' },
  note: { fontSize: 12, fontFamily: 'Inter', lineHeight: 17 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 100, borderWidth: 1, maxWidth: '100%' },
  chipText: { fontSize: 13, fontFamily: 'InterMedium' },
});
