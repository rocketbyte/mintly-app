import { useState } from 'react';
import { View } from 'react-native';
import { Button, ListRow, Sheet } from '@/components/primitives';
import { useWalletSettings } from '@/hooks/use-me';
import { useToday } from '@/hooks/use-today';
import { useTranslation } from '@/lib/i18n';
import { buildPeriod, formatRange, PERIOD_KEYS, type PeriodKey } from '@/lib/period';

/** Chooses the period that a whole page is about. */
export function PeriodSelect({ value, onChange }: { value: PeriodKey; onChange: (key: PeriodKey) => void }) {
  const { t } = useTranslation();
  const { language } = useWalletSettings();
  const today = useToday();
  const [isOpen, setOpen] = useState(false);

  return (
    <View>
      <Button kind="secondary" icon="calendar" label={t(`periods.${value}`)} onPress={() => setOpen(true)} />
      <Sheet visible={isOpen} onClose={() => setOpen(false)} title={t('periods.title')}>
        <View>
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
