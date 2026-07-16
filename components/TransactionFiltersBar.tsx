import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useThemeColors } from '@/constants/theme';
import { BottomSheet } from '@/components/BottomSheet';
import { CategoryBadge } from '@/components/CategoryBadge';
import { resolveCategory } from '@/constants/categories';
import type { CategoryKey } from '@/constants/categories';
import { useTranslation, useCategoryLabel, type TranslationKey } from '@/lib/i18n';
import { PinIcon, RepeatIcon } from '@/components/icons';
import type { SupportedCategory } from '@/types';

/** Date-scope options. Ids match the screen's existing filter logic. */
export const DATE_FILTER_OPTIONS = [
  { id: 'all', labelKey: 'filters.allTime' },
  { id: '7d', labelKey: 'filters.last7days' },
  { id: '30d', labelKey: 'filters.last30days' },
  { id: 'mtd', labelKey: 'filters.thisMonth' },
  { id: 'lastMonth', labelKey: 'filters.lastMonth' },
] as const satisfies ReadonlyArray<{ id: string; labelKey: TranslationKey }>;

export type DateFilterId = (typeof DATE_FILTER_OPTIONS)[number]['id'];

/** Transaction-type options: all rows, fixed expenses only, or recurrent only. */
export const TYPE_FILTER_OPTIONS = [
  { id: 'all', labelKey: 'filters.allTypes' },
  { id: 'fixed', labelKey: 'filters.fixedExpenses' },
  { id: 'recurrent', labelKey: 'filters.recurrent' },
] as const satisfies ReadonlyArray<{ id: string; labelKey: TranslationKey }>;

export type TypeFilterId = (typeof TYPE_FILTER_OPTIONS)[number]['id'];

interface TransactionFiltersBarProps {
  isDark: boolean;
  dateFilter: string;
  catFilter: string;
  typeFilter: string;
  supportedCategories: SupportedCategory[];
  onChangeDate: (id: DateFilterId) => void;
  onChangeCategory: (key: string) => void;
  onChangeType: (id: TypeFilterId) => void;
}

/**
 * Mobile transaction filters: compact dropdown pills (Date, Category, Type)
 * under the search bar, each opening the shared bottom sheet. Replaces the
 * previous two stacked horizontal chip rows — the long category scroll in
 * particular — with one tidy row that reflects the active selection and clears
 * in a tap.
 */
export function TransactionFiltersBar({
  isDark,
  dateFilter,
  catFilter,
  typeFilter,
  supportedCategories,
  onChangeDate,
  onChangeCategory,
  onChangeType,
}: TransactionFiltersBarProps) {
  const t = useThemeColors(isDark);
  const { t: tr } = useTranslation();
  const categoryLabel = useCategoryLabel();
  const [dateOpen, setDateOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);

  const dateOption = DATE_FILTER_OPTIONS.find((o) => o.id === dateFilter) ?? DATE_FILTER_OPTIONS[3];
  const dateActive = dateFilter !== 'all';
  const catActive = catFilter !== 'all';
  const selectedCat = catActive ? resolveCategory(catFilter) : null;
  const typeOption = TYPE_FILTER_OPTIONS.find((o) => o.id === typeFilter) ?? TYPE_FILTER_OPTIONS[0];
  const typeActive = typeFilter !== 'all';

  return (
    <View style={styles.row}>
      {/* Date pill */}
      <FilterPill
        t={t}
        active={dateActive}
        onPress={() => setDateOpen(true)}
        icon={
          <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={dateActive ? t.accent : t.dim} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M3 4h18v18H3z" />
            <Path d="M16 2v4M8 2v4M3 10h18" />
          </Svg>
        }
        label={tr(dateOption.labelKey)}
      />

      {/* Category pill */}
      <FilterPill
        t={t}
        active={catActive}
        onPress={() => setCatOpen(true)}
        onClear={catActive ? () => onChangeCategory('all') : undefined}
        icon={
          selectedCat ? (
            <CategoryBadge category={selectedCat.key} size={18} radius={6} />
          ) : (
            <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={t.dim} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
              <Path d="M7 7h.01" />
            </Svg>
          )
        }
        label={selectedCat ? categoryLabel(selectedCat.key) : tr('filters.category')}
      />

      {/* Type pill (fixed / recurrent) */}
      <FilterPill
        t={t}
        active={typeActive}
        onPress={() => setTypeOpen(true)}
        onClear={typeActive ? () => onChangeType('all') : undefined}
        clearLabel={tr('filters.clearType')}
        icon={
          typeFilter === 'fixed' ? (
            <PinIcon color={t.accent} size={15} />
          ) : typeFilter === 'recurrent' ? (
            <RepeatIcon color={t.accent} size={15} />
          ) : (
            <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={t.dim} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" />
              <Path d="M1 14h6M9 8h6M17 16h6" />
            </Svg>
          )
        }
        label={typeActive ? tr(typeOption.labelKey) : tr('filters.type')}
      />

      {/* Date sheet */}
      <BottomSheet visible={dateOpen} onClose={() => setDateOpen(false)} isDark={isDark}>
        <SheetHeader t={t} label={tr('filters.dateRange')} />
        <Animated.View entering={FadeIn.duration(160)} style={styles.list}>
          {DATE_FILTER_OPTIONS.map((o) => (
            <OptionRow
              key={o.id}
              t={t}
              isDark={isDark}
              label={tr(o.labelKey)}
              selected={o.id === dateFilter}
              onPress={() => {
                onChangeDate(o.id);
                setDateOpen(false);
              }}
            />
          ))}
        </Animated.View>
      </BottomSheet>

      {/* Category sheet */}
      <BottomSheet visible={catOpen} onClose={() => setCatOpen(false)} isDark={isDark}>
        <SheetHeader t={t} label={tr('filters.category')} />
        <Animated.ScrollView
          entering={FadeIn.duration(160)}
          style={styles.catScroll}
          contentContainerStyle={styles.list}
        >
          <OptionRow
            t={t}
            isDark={isDark}
            label={tr('filters.allCategories')}
            selected={!catActive}
            onPress={() => {
              onChangeCategory('all');
              setCatOpen(false);
            }}
            leading={
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={t.dim} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" />
              </Svg>
            }
          />
          {supportedCategories.map((c) => (
            <OptionRow
              key={c.key}
              t={t}
              isDark={isDark}
              label={categoryLabel(c.key)}
              selected={c.key === catFilter}
              onPress={() => {
                onChangeCategory(c.key);
                setCatOpen(false);
              }}
              leading={<CategoryBadge category={c.key} size={28} radius={8} />}
            />
          ))}
        </Animated.ScrollView>
      </BottomSheet>

      {/* Type sheet */}
      <BottomSheet visible={typeOpen} onClose={() => setTypeOpen(false)} isDark={isDark}>
        <SheetHeader t={t} label={tr('filters.type')} />
        <Animated.View entering={FadeIn.duration(160)} style={styles.list}>
          {TYPE_FILTER_OPTIONS.map((o) => (
            <OptionRow
              key={o.id}
              t={t}
              isDark={isDark}
              label={tr(o.labelKey)}
              selected={o.id === typeFilter}
              onPress={() => {
                onChangeType(o.id);
                setTypeOpen(false);
              }}
              leading={
                o.id === 'fixed' ? (
                  <PinIcon color={o.id === typeFilter ? t.accent : t.dim} size={18} />
                ) : o.id === 'recurrent' ? (
                  <RepeatIcon color={o.id === typeFilter ? t.accent : t.dim} size={18} />
                ) : undefined
              }
            />
          ))}
        </Animated.View>
      </BottomSheet>
    </View>
  );
}

interface ThemeColors {
  ink: string;
  dim: string;
  card: string;
  hair: string;
  accent: string;
}

interface FilterPillProps {
  t: ThemeColors;
  active: boolean;
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  onClear?: () => void;
  /** Accessibility label for the clear control; defaults to the category one. */
  clearLabel?: string;
}

function FilterPill({ t, active, label, icon, onPress, onClear, clearLabel }: FilterPillProps) {
  const { t: tr } = useTranslation();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        {
          borderColor: active ? t.accent : t.hair,
          backgroundColor: active ? withAlpha(t.accent, 0.12) : t.card,
        },
        pressed && styles.pillPressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={tr('filters.filterBy', { label })}
    >
      {icon}
      <Text style={[styles.pillText, { color: active ? t.accent : t.ink }]} numberOfLines={1}>
        {label}
      </Text>
      {onClear ? (
        <Pressable onPress={onClear} hitSlop={8} accessibilityLabel={clearLabel ?? tr('filters.clearCategory')}>
          <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M18 6L6 18M6 6l12 12" />
          </Svg>
        </Pressable>
      ) : (
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={active ? t.accent : t.dim} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <Path d="m6 9 6 6 6-6" />
        </Svg>
      )}
    </Pressable>
  );
}

function SheetHeader({ t, label }: { t: ThemeColors; label: string }) {
  return (
    <>
      <View style={styles.headerRow}>
        <Text style={[styles.headerLabel, { color: t.dim }]}>{label}</Text>
      </View>
      <View style={[styles.divider, { backgroundColor: t.hair }]} />
    </>
  );
}

interface OptionRowProps {
  t: ThemeColors;
  isDark: boolean;
  label: string;
  selected: boolean;
  onPress: () => void;
  leading?: React.ReactNode;
}

function OptionRow({ t, isDark, label, selected, onPress, leading }: OptionRowProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.optRow,
        selected && { backgroundColor: isDark ? 'rgba(245,241,232,0.06)' : '#F2EDE4' },
        pressed && styles.pillPressed,
      ]}
    >
      {leading}
      <Text
        style={[
          styles.optLabel,
          { color: selected ? t.accent : t.ink, fontFamily: selected ? 'InterSemiBold' : 'Inter' },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      {selected && (
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M20 6L9 17l-5-5" />
        </Svg>
      )}
    </Pressable>
  );
}

/** Hex (#RRGGBB) + alpha → rgba(). Used for the active pill tint. */
function withAlpha(hex: string, alpha: number): string {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) return hex;
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => parseInt(h, 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 10 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingLeft: 12,
    paddingRight: 10,
    height: 38,
    borderRadius: 100,
    borderWidth: 0.5,
    maxWidth: '60%',
    // Three pills share the row now — let each compress instead of overflowing.
    flexShrink: 1,
  },
  pillPressed: { opacity: 0.6 },
  pillText: { fontSize: 13, fontFamily: 'InterMedium', flexShrink: 1 },
  headerRow: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  headerLabel: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.6 },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 14, marginBottom: 2 },
  catScroll: { maxHeight: 380 },
  list: { paddingVertical: 4, paddingHorizontal: 6 },
  optRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
  },
  optLabel: { flex: 1, fontSize: 15 },
});
