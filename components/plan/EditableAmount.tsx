import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/icons';
import { AmountField, Figure, Text } from '@/components/primitives';
import { pressStyle } from '@/components/primitives/press';
import { space, TOUCH } from '@/constants/theme';
import { useMoney } from '@/hooks/use-money';
import type { TypedAmount } from '@/lib/budget-form';

interface EditableAmountProps {
  /** What the amount is, for the field and for screen readers. */
  label: string;
  value: TypedAmount;
  onChange: (value: TypedAmount) => void;
  /** Said instead of an amount while there is none. */
  placeholder: string;
  help?: string;
  error?: string | null;
  /** The amount that leads the page. */
  isMain?: boolean;
  disabled?: boolean;
}

/** A field that closes moves what is under it: first the tap that made it close reaches its button. */
const CLOSE_AFTER = 300;

/** An amount that turns into a field when it is tapped. */
export function EditableAmount({ label, value, onChange, placeholder, help, error, isMain, disabled }: EditableAmountProps) {
  const money = useMoney();
  // The value at that moment; null while it is only read. What is not an amount yet can only be put right in the field.
  const [typing, setTyping] = useState<{ initial: number | null } | null>(value === undefined || (isMain && !value) ? { initial: null } : null);

  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(closing.current), []);

  if (typing && !disabled) {
    return (
      <View style={!isMain && styles.field}>
        <AmountField
          label={label}
          hideLabel={!isMain}
          initial={typing.initial}
          onChange={onChange}
          help={help}
          error={error}
          placeholder={isMain ? undefined : placeholder}
          autoFocus
          returnKeyType="done"
          // Something that is not an amount stays in its field, with what is wrong.
          onBlur={() => {
            if (value !== undefined && (value || !isMain)) closing.current = setTimeout(() => setTyping(null), CLOSE_AFTER);
          }}
          onFocus={() => clearTimeout(closing.current)}
          onSubmitEditing={(event) => (event.target as unknown as { blur?: () => void }).blur?.()}
        />
      </View>
    );
  }
  const text = value ? money(value) : placeholder;
  const words = isMain ? (
    <Figure>{text}</Figure>
  ) : (
    <Text weight="bold" figures>
      {text}
    </Text>
  );
  if (disabled) return words;
  return (
    <Pressable
      role="button"
      aria-label={`${label}: ${text}`}
      onPress={() => setTyping({ initial: value || null })}
      style={(state) => [styles.button, pressStyle(state)]}
    >
      {words}
      <Icon name="edit" size={isMain ? 18 : 14} tone="dim" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { flexGrow: 1, flexBasis: 130, maxWidth: 220 },
  button: { flexDirection: 'row', alignSelf: 'flex-start', alignItems: 'center', gap: space.xs, minHeight: TOUCH, maxWidth: '100%' },
});
