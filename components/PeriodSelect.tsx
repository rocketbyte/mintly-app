import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/icons';
import { Button, ListRow, Sheet, Text } from '@/components/primitives';
import { space, TOUCH } from '@/constants/theme';
import { useWalletSettings } from '@/hooks/use-me';
import { useToday } from '@/hooks/use-today';
import { useTranslation } from '@/lib/i18n';
import { buildPeriod, describePeriod, formatRange, PERIOD_KEYS, type PeriodKey } from '@/lib/period';

interface PeriodSelectProps {
  value: PeriodKey;
  onChange: (key: PeriodKey) => void;
  /** The dates themselves, as the title of the page. */
  isTitle?: boolean;
}

const capitalised = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Chooses the period that a whole page is about. */
export function PeriodSelect({ value, onChange, isTitle }: PeriodSelectProps) {
  const { t } = useTranslation();
  const { language } = useWalletSettings();
  const today = useToday();
  const [isOpen, setOpen] = useState(false);

  return (
    <View>
      {isTitle ? (
        <View role="heading" aria-level={1} style={styles.title}>
          <Pressable role="button" aria-expanded={isOpen} onPress={() => setOpen(true)} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <Text size="figure" weight="bold" style={styles.words}>
              {capitalised(describePeriod(buildPeriod(value, today), language))}
            </Text>
            <Icon name="down" size={20} tone="dim" />
          </Pressable>
        </View>
      ) : (
        <Button kind="secondary" icon="calendar" label={t(`periods.${value}`)} onPress={() => setOpen(true)} />
      )}
      <Sheet visible={isOpen} onClose={() => setOpen(false)} title={t('periods.title')}>
        <View style={{ marginHorizontal: -space.lg }}>
          {PERIOD_KEYS.map((key, index) => (
            <ListRow
              key={key}
              title={t(`periods.${key}`)}
              detail={formatRange(buildPeriod(key, today), language)}
              selected={key === value}
              divided={index > 0}
              onPress={() => {
                setOpen(false);
                onChange(key);
              }}
            />
          ))}
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { flexDirection: 'row' },
  button: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: TOUCH, flexShrink: 1 },
  words: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
});
