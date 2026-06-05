import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useThemeColors } from '@/constants/theme';
import { BottomSheet } from '@/components/BottomSheet';
import {
  PERIOD_PRESETS,
  describePeriod,
  describePeriodLong,
  type DatePeriod,
} from '@/lib/period';

interface PeriodPickerProps {
  isDark: boolean;
  period: DatePeriod;
  onChange: (period: DatePeriod) => void;
  /**
   * `chip` (default) is the compact pill used on the web dashboard. `inline`
   * turns the period's long label (e.g. "April 2026") into the tappable header
   * title with a chevron — used on mobile so the picker IS the header rather
   * than an orphaned chip below it.
   */
  variant?: 'chip' | 'inline';
}

/**
 * Period selector for the dashboard. The choices open on the shared
 * `BottomSheet` so the experience matches the transaction modals — a draggable,
 * spring-in sheet at mobile width and a centered dialog on desktop web. The
 * trigger is either a compact chip or the inline header title (see `variant`).
 */
export function PeriodPicker({ isDark, period, onChange, variant = 'chip' }: PeriodPickerProps) {
  const t = useThemeColors(isDark);
  const [open, setOpen] = useState(false);
  const label = describePeriod(period);
  const longLabel = describePeriodLong(period);

  const handleSelect = (next: DatePeriod) => {
    setOpen(false);
    onChange(next);
  };

  return (
    <>
      {variant === 'inline' ? (
        <Pressable
          style={({ pressed }) => [styles.inlineTrigger, pressed && styles.inlinePressed]}
          onPress={() => setOpen(true)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Change period, currently ${label}`}
        >
          <Text style={[styles.inlineTitle, { color: t.ink }]} numberOfLines={1}>
            {longLabel}
          </Text>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={t.dim} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="m6 9 6 6 6-6" />
          </Svg>
        </Pressable>
      ) : (
        <Pressable
          style={[styles.chip, { backgroundColor: t.card, borderColor: t.hair }]}
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Change period, currently ${label}`}
        >
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={t.dim} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M3 4h18v18H3z" />
            <Path d="M16 2v4M8 2v4M3 10h18" />
          </Svg>
          <Text style={[styles.chipText, { color: t.ink }]}>{label}</Text>
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={t.dim} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M9 18l6-6-6-6" />
          </Svg>
        </Pressable>
      )}

      <BottomSheet visible={open} onClose={() => setOpen(false)} isDark={isDark}>
        <View style={styles.headerRow}>
          <Text style={[styles.headerLabel, { color: t.dim }]} numberOfLines={1}>
            Select period
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: t.hair }]} />

        <Animated.View entering={FadeIn.duration(160)} style={styles.list}>
          {PERIOD_PRESETS.map((preset) => {
            const candidate = preset.build();
            const isActive =
              candidate.startDate === period.startDate &&
              candidate.endDate === period.endDate;
            return (
              <Pressable
                key={preset.key}
                onPress={() => handleSelect(candidate)}
                style={({ pressed }) => [
                  styles.row,
                  isActive && { backgroundColor: isDark ? 'rgba(245,241,232,0.06)' : '#F2EDE4' },
                  pressed && styles.rowPressed,
                ]}
              >
                <Text
                  style={[
                    styles.rowLabel,
                    { color: isActive ? t.accent : t.ink, fontFamily: isActive ? 'InterSemiBold' : 'Inter' },
                  ]}
                >
                  {preset.label}
                </Text>
                {isActive && (
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M20 6L9 17l-5-5" />
                  </Svg>
                )}
              </Pressable>
            );
          })}
        </Animated.View>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 0.5,
  },
  chipText: { fontSize: 13, fontFamily: 'InterMedium' },
  inlineTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  inlinePressed: { opacity: 0.6 },
  inlineTitle: { fontSize: 26, fontFamily: 'InterBold', letterSpacing: -0.8, flexShrink: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerLabel: { flex: 1, fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.6 },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 14, marginBottom: 2 },
  list: { paddingVertical: 4, paddingHorizontal: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 10,
  },
  rowPressed: { opacity: 0.6 },
  rowLabel: { flex: 1, fontSize: 15 },
});
