import { useId, useState, type ReactNode, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { font, radius, space, textSize } from '@/constants/theme';
import { Icon, type IconName } from '@/components/icons';
import { useWalletSettings } from '@/hooks/use-me';
import { amountToText, currencySymbol, parseAmount } from '@/lib/money';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { Text } from './Text';

export interface FieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  /** Hides the label from view where a placeholder and an icon already say it, as in a search. It has no edge until it has the focus. */
  hideLabel?: boolean;
  help?: string;
  /** What is wrong with the value, shown and read beside it. */
  error?: string | null;
  icon?: IconName;
  /** Written before the value, such as a currency. */
  prefix?: string;
  end?: ReactNode;
  /** The amount that leads a form, in large figures. */
  isMain?: boolean;
  ref?: Ref<TextInput>;
}

export function Field({ label, hideLabel, help, error, icon, prefix, end, isMain, multiline, onFocus, onBlur, ...input }: FieldProps) {
  const theme = useTheme();
  const id = useId();
  const [isFocused, setFocused] = useState(false);
  const note = error || help;
  return (
    <View style={styles.field}>
      {!hideLabel && (
        <Text size="label" weight="semibold" tone="dim">
          {label}
        </Text>
      )}
      <View
        style={[
          styles.box,
          multiline && styles.tall,
          { backgroundColor: hideLabel ? theme.card : theme.field, borderColor: error ? theme.neg : isFocused ? theme.ink : hideLabel ? theme.card : theme.edge },
          (isFocused || !!error) && styles.strong,
        ]}
      >
        {icon && <Icon name={icon} size={18} tone="dim" />}
        {prefix && (
          <Text size={isMain ? 'figure' : 'body'} tone="dim" figures>
            {prefix}
          </Text>
        )}
        <TextInput
          placeholderTextColor={theme.dim}
          multiline={multiline}
          {...input}
          aria-label={label}
          {...{ 'aria-invalid': error ? true : undefined, 'aria-describedby': note ? id : undefined }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, isMain && styles.main, multiline && styles.multiline, { color: theme.ink }]}
        />
        {end}
      </View>
      {note && (
        <Text id={id} size="caption" tone={error ? 'neg' : 'dim'} role={error ? 'alert' : undefined}>
          {note}
        </Text>
      )}
    </View>
  );
}

interface AmountFieldProps extends Omit<FieldProps, 'value' | 'onChange' | 'onChangeText' | 'prefix' | 'keyboardType'> {
  /** The value the field starts with. Give another `key` to start again. */
  initial?: number | null;
  currency?: string;
  /** Null when empty; undefined while the text is not an amount. */
  onChange: (amount: number | null | undefined) => void;
}

/** An amount of money, typed as `1,250.50` or `1.250,50`. */
export function AmountField({ initial = null, currency, onChange, error, onBlur, ...props }: AmountFieldProps) {
  const { t, language } = useTranslation();
  const settings = useWalletSettings();
  const [text, setText] = useState(initial === null ? '' : amountToText(initial, language));
  const [isLeft, setLeft] = useState(false);
  const read = (value: string) => (value.trim() ? (parseAmount(value) ?? undefined) : null);
  const isWrong = isLeft && read(text) === undefined;

  return (
    <Field
      {...props}
      value={text}
      prefix={currencySymbol(currency ?? settings.currency, language).trim()}
      keyboardType="decimal-pad"
      error={isWrong ? t('errors.amount') : error}
      onChangeText={(value) => {
        setText(value);
        onChange(read(value));
      }}
      onFocus={() => setLeft(false)}
      onBlur={(event) => {
        setLeft(true);
        // Written back as it was understood, so a misreading shows before it is saved.
        const amount = read(text);
        if (typeof amount === 'number') setText(amountToText(amount, language));
        onBlur?.(event);
      }}
    />
  );
}

const styles = StyleSheet.create({
  field: { gap: space.xs },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: radius.control,
    borderWidth: 1,
  },
  tall: { alignItems: 'flex-start', paddingVertical: space.sm },
  // The same space inside, so that nothing moves when the edge gets thicker.
  strong: { borderWidth: 2, paddingHorizontal: 13 },
  input: {
    ...textSize.body,
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    fontFamily: font.semibold,
    fontVariant: ['tabular-nums'],
    // The box around it shows the focus.
    ...({ outlineStyle: 'none' } as object),
  },
  main: { ...textSize.figure, minHeight: 60, fontFamily: font.bold },
  multiline: { minHeight: 72, textAlignVertical: 'top' },
});
