import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { Colors } from '../../constants/colors';

// ── Currency formatter ───────────────────────────────────────
export const fmt = (n: number, opts: { compact?: boolean; sign?: boolean; cents?: boolean } = {}): string => {
  const { compact = false, sign = false, cents = true } = opts;
  const abs = Math.abs(n);
  let str: string;
  if (compact && abs >= 1000) {
    str = '$' + (abs / 1000).toFixed(abs >= 10000 ? 1 : 2).replace(/\.?0+$/, '') + 'k';
  } else {
    str = '$' + abs.toLocaleString('en-US', {
      minimumFractionDigits: cents ? 2 : 0,
      maximumFractionDigits: cents ? 2 : 0,
    });
  }
  if (sign) return (n < 0 ? '−' : '+') + str;
  return (n < 0 ? '−' : '') + str;
};

// ── Card ─────────────────────────────────────────────────────
interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  dark?: boolean;
  onPress?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, style, dark, onPress }) => {
  const bg = dark ? '#242424' : '#FFFFFF';
  const content = (
    <View style={[styles.card, { backgroundColor: bg }, style]}>
      {children}
    </View>
  );
  if (onPress) return <TouchableOpacity onPress={onPress} activeOpacity={0.85}>{content}</TouchableOpacity>;
  return content;
};

// ── Section header ───────────────────────────────────────────
interface SectionHeaderProps {
  title: string;
  action?: string;
  onAction?: () => void;
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, action, onAction, dark, style }) => (
  <View style={[styles.sectionRow, style]}>
    <Text style={[styles.sectionTitle, { color: dark ? Colors.inkDark : Colors.ink }]}>{title}</Text>
    {action && (
      <TouchableOpacity onPress={onAction}>
        <Text style={[styles.sectionAction, { color: Colors.accent }]}>{action}</Text>
      </TouchableOpacity>
    )}
  </View>
);

// ── Chip / pill button ───────────────────────────────────────
interface ChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const Chip: React.FC<ChipProps> = ({ label, active, onPress, dark, style }) => (
  <TouchableOpacity
    onPress={onPress}
    style={[
      styles.chip,
      {
        backgroundColor: active ? Colors.accent : (dark ? '#333' : '#F0EDE7'),
        borderColor: active ? Colors.accent : 'transparent',
      },
      style,
    ]}
    activeOpacity={0.75}
  >
    <Text style={[styles.chipText, { color: active ? '#FFF' : (dark ? '#CCC' : Colors.muted) }]}>
      {label}
    </Text>
  </TouchableOpacity>
);

// ── Amount display ───────────────────────────────────────────
interface AmountTextProps {
  amount: number;
  style?: TextStyle;
  size?: number;
  dark?: boolean;
}

export const AmountText: React.FC<AmountTextProps> = ({ amount, style, size = 16, dark }) => {
  const isIncome = amount > 0;
  const color = isIncome ? Colors.success : (dark ? Colors.inkDark : Colors.ink);
  return (
    <Text style={[{ fontFamily: 'JetBrainsMono', fontSize: size, color, fontWeight: '500' }, style]}>
      {isIncome ? '+' : '−'}{fmt(Math.abs(amount))}
    </Text>
  );
};

// ── Empty state ───────────────────────────────────────────────
interface EmptyStateProps {
  icon?: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, subtitle, dark }) => (
  <View style={styles.emptyState}>
    <Text style={[styles.emptyTitle, { color: dark ? Colors.inkDark : Colors.ink }]}>{title}</Text>
    {subtitle && <Text style={[styles.emptySubtitle, { color: Colors.muted }]}>{subtitle}</Text>}
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionAction: {
    fontSize: 14,
    fontWeight: '500',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    marginRight: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
});
