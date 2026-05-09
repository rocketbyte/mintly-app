import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useThemeColors } from '@/constants/theme';
import {
  PERIOD_PRESETS,
  describePeriod,
  type DatePeriod,
} from '@/lib/period';

interface PeriodPickerProps {
  isDark: boolean;
  period: DatePeriod;
  onChange: (period: DatePeriod) => void;
}

export function PeriodPicker({ isDark, period, onChange }: PeriodPickerProps) {
  const t = useThemeColors(isDark);
  const [open, setOpen] = useState(false);
  const label = describePeriod(period);

  const handleSelect = (next: DatePeriod) => {
    setOpen(false);
    onChange(next);
  };

  return (
    <>
      <Pressable
        style={[styles.chip, { backgroundColor: t.card, borderColor: t.hair }]}
        onPress={() => setOpen(true)}
      >
        <Text style={{ fontSize: 13, color: t.dim }}>📅</Text>
        <Text style={[styles.chipText, { color: t.ink }]}>{label}</Text>
        <Text style={{ color: t.dim }}>›</Text>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable
            style={[styles.menu, { backgroundColor: t.card, borderColor: t.hair }]}
            onPress={(e) => e.stopPropagation()}
          >
            {PERIOD_PRESETS.map((preset) => {
              const candidate = preset.build();
              const isActive =
                candidate.startDate === period.startDate &&
                candidate.endDate === period.endDate;
              return (
                <Pressable
                  key={preset.key}
                  style={[
                    styles.menuItem,
                    isActive && { backgroundColor: isDark ? 'rgba(139,111,71,0.18)' : '#F3EDE2' },
                  ]}
                  onPress={() => handleSelect(candidate)}
                >
                  <Text
                    style={[
                      styles.menuItemText,
                      { color: isActive ? t.accent : t.ink, fontWeight: isActive ? '600' : '500' },
                    ]}
                  >
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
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
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  menu: {
    minWidth: 220,
    borderRadius: 14,
    borderWidth: 0.5,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  menuItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  menuItemText: { fontSize: 14, fontFamily: 'Inter' },
});
