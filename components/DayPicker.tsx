import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/icons';
import { Chip, ChipGroup, IconButton, Text } from '@/components/primitives';
import { pressStyle } from '@/components/primitives/press';
import { CARD_PADDING, radius, space, TOUCH } from '@/constants/theme';
import { useWalletSettings } from '@/hooks/use-me';
import { useToday } from '@/hooks/use-today';
import { useTranslation } from '@/lib/i18n';
import { addDays, addMonths, daysInMonth, formatLongDay, formatMonth, weekdayNames, weekdayOf, type Day } from '@/lib/period';
import { useTheme } from '@/lib/theme';

interface DayFieldProps {
  label: string;
  value: Day | null;
  onChange: (day: Day) => void;
  error?: string | null;
  /** Offers today and yesterday beside the calendar. */
  shortcuts?: boolean;
  min?: Day;
}

/** A past day, or today, chosen from a calendar that opens under the field. */
export function DayField({ label, value, onChange, error, shortcuts, min }: DayFieldProps) {
  const theme = useTheme();
  const { t, language } = useTranslation();
  const today = useToday();
  const [isOpen, setOpen] = useState(false);
  const pick = (day: Day) => {
    setOpen(false);
    onChange(day);
  };
  const text = value ? formatLongDay(value, language, today) : t('dates.choose');

  return (
    <View style={styles.field}>
      <Text size="label" weight="semibold" tone="dim">
        {label}
      </Text>
      <Pressable
        role="button"
        aria-label={`${label}: ${text}`}
        aria-expanded={isOpen}
        onPress={() => setOpen(!isOpen)}
        style={(state) => [pressStyle(state), styles.box, { backgroundColor: theme.field, borderColor: error ? theme.neg : theme.edge }]}
      >
        <Icon name="calendar" size={18} tone="dim" />
        <Text tone={value ? 'ink' : 'dim'} style={styles.text}>
          {text}
        </Text>
        <Icon name={isOpen ? 'up' : 'down'} size={16} tone="dim" />
      </Pressable>
      {error && (
        <Text size="caption" tone="neg" role="alert">
          {error}
        </Text>
      )}
      {shortcuts && !isOpen && (
        <ChipGroup>
          <Chip label={t('common.today')} selected={value === today} onPress={() => pick(today)} />
          <Chip label={t('common.yesterday')} selected={value === addDays(today, -1)} onPress={() => pick(addDays(today, -1))} />
        </ChipGroup>
      )}
      {isOpen && <Calendar value={value} min={min} max={today} onPick={pick} />}
    </View>
  );
}

function Calendar({ value, min, max, onPick }: { value: Day | null; min?: Day; max: Day; onPick: (day: Day) => void }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { language } = useWalletSettings();
  const [month, setMonth] = useState(`${(value ?? max).slice(0, 7)}-01`);
  const last = daysInMonth(month);
  const days = Array.from({ length: last }, (_, index) => addDays(month, index));
  const canGo = (count: number) => addMonths(month, count) <= max;

  return (
    <View style={[styles.calendar, { borderColor: theme.hair, backgroundColor: theme.card }]}>
      <View style={styles.months}>
        <IconButton icon="back" label={t('dates.previousMonth')} onPress={() => setMonth(addMonths(month, -1))} />
        <Text weight="bold" style={styles.month} aria-live="polite">
          {formatMonth(month, language)}
        </Text>
        <IconButton icon="next" label={t('dates.nextMonth')} disabled={!canGo(1)} onPress={() => setMonth(addMonths(month, 1))} />
      </View>
      <View style={styles.week} aria-hidden>
        {weekdayNames(language).map((name, index) => (
          <Text key={index} size="caption" tone="dim" style={styles.weekday}>
            {name}
          </Text>
        ))}
      </View>
      <View style={styles.week}>
        {Array.from({ length: weekdayOf(month) }, (_, index) => (
          <View key={`gap${index}`} style={styles.cell} />
        ))}
        {days.map((day) => {
          const isOut = day > max || (min !== undefined && day < min);
          const isOn = day === value;
          return (
            <Pressable
              key={day}
              role="button"
              aria-label={formatLongDay(day, language, max)}
              aria-pressed={isOn}
              disabled={isOut}
              onPress={() => onPick(day)}
              style={(state) => [styles.cell, styles.day, isOn && { backgroundColor: theme.accentFill }, isOut && styles.out, !isOut && pressStyle(state, isOn ? undefined : theme.sel)]}
            >
              <Text size="label" weight={isOn ? 'bold' : 'medium'} tone={isOn ? 'onAccent' : 'ink'} figures>
                {Number(day.slice(8))}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.years}>
        <Chip label={t('dates.yearBefore')} onPress={() => setMonth(addMonths(month, -12))} />
        {canGo(12) && <Chip label={t('dates.yearAfter')} onPress={() => setMonth(addMonths(month, 12))} />}
      </View>
    </View>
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
  text: { flex: 1 },
  // From edge to edge of its sheet: seven days of 44 px need the width of the narrowest phone.
  calendar: { marginHorizontal: -CARD_PADDING, paddingVertical: space.sm, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth },
  months: { flexDirection: 'row', alignItems: 'center' },
  month: { flex: 1, textAlign: 'center' },
  week: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: `${100 / 7}%`, textAlign: 'center' },
  cell: { width: `${100 / 7}%`, minHeight: TOUCH },
  day: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.control },
  years: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg },
  out: { opacity: 0.35 },
});
