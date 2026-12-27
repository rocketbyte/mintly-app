import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';

import { fmt } from '@/components/primitives';
import { useThemeColors } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { nextCardPayment } from '@/lib/card-figures';
import { useTranslation } from '@/lib/i18n';
import { toIsoDate } from '@/lib/period';

/** One quiet dashboard line with the next card payment; nothing when none is due. */
export function NextCardPayment({ isDark }: { isDark: boolean }) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const next = nextCardPayment(useCreditCards().data ?? []);
  if (!next) return null;

  const isPast = next.dueDate < toIsoDate(new Date());
  return (
    <Pressable
      onPress={() => router.push('/(tabs)/cards' as never)}
      role="link"
      style={({ pressed }) => [styles.line, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Text style={[styles.text, { color: next.isOverdue ? c.neg : c.ink }]}>
        {t(isPast ? 'dashboard.cardWasDue' : 'dashboard.cardDue', { amount: fmt(next.total), date: dayLabel(next.dueDate) })}
      </Text>
      <Text style={{ color: c.dim, fontSize: 18 }} aria-hidden>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 44,
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  text: { flexShrink: 1, fontSize: 14, fontFamily: 'InterMedium' },
});
