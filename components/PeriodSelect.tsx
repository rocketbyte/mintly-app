import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/icons';
import { Button, ListRow, Sheet, Text } from '@/components/primitives';
import { pressStyle } from '@/components/primitives/press';
import { CARD_PADDING, space, TOUCH } from '@/constants/theme';
import { useWalletSettings } from '@/hooks/use-me';
import { useToday } from '@/hooks/use-today';
import { useTranslation } from '@/lib/i18n';
import { buildPeriod, describePeriod, formatRange, PERIOD_KEYS, type PeriodKey } from '@/lib/period';

interface PeriodSelectProps {
  value: PeriodKey;
  onChange: (key: PeriodKey) => void;
  /** Words under the name of the wallet, which name the page. */
  isTitle?: boolean;
}

const capitalised = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Chooses the period that a whole page is about. */
export function PeriodSelect({ value, onChange, isTitle }: PeriodSelectProps) {
  const { t } = useTranslation();
  const { language } = useWalletSettings();
  const today = useToday();
  const [isOpen, setOpen] = useState(false);
  const anchor = useRef<View>(null);
  const text = capitalised(describePeriod(buildPeriod(value, today), language));

  return (
    <View ref={anchor}>
      {isTitle ? (
        <View role="heading" aria-level={1} style={styles.title}>
          <Pressable role="button" aria-expanded={isOpen} onPress={() => setOpen(true)} style={(state) => [styles.button, pressStyle(state)]}>
            <Text size="label" weight="semibold" tone="dim" style={styles.words}>
              {text}
            </Text>
            <Icon name="down" size={16} tone="dim" />
          </Pressable>
        </View>
      ) : (
        <Button kind="raised" opens label={text} onPress={() => setOpen(true)} />
      )}
      <Sheet visible={isOpen} onClose={() => setOpen(false)} anchor={anchor} title={t('periods.title')}>
        <View style={{ marginHorizontal: -CARD_PADDING }}>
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
  button: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: TOUCH, flexShrink: 1 },
  words: { flexShrink: 1 },
});
