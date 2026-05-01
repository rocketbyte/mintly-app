import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SparkleIcon } from '@/components/icons';
import { useThemeColors } from '@/constants/theme';

const TRUST_BADGES = ['SOC 2 Type II', 'E2E encrypted', 'GDPR'] as const;

interface BrandPanelProps {
  isDark: boolean;
}

export function BrandPanel({ isDark }: BrandPanelProps) {
  const t = useThemeColors(isDark);
  const background = isDark ? '#1A1A1A' : '#F3EDE2';

  return (
    <View style={[styles.panel, { backgroundColor: background, borderRightColor: t.hair }]}>
      <View style={styles.logo}>
        <View style={[styles.logoIcon, { backgroundColor: t.accent }]}>
          <SparkleIcon color="#fff" size={16} />
        </View>
        <Text style={[styles.logoText, { color: t.ink }]}>Mintly</Text>
      </View>

      <View style={styles.heroBlock}>
        <Text style={[styles.hero, { color: t.ink }]}>
          An AI agent for money, not another spreadsheet.
        </Text>
        <Text style={[styles.heroSub, { color: t.dim }]}>
          Mintly reads your receipts from email and SMS, categorizes every charge, and keeps you
          honest about your budget — with a chat-first interface.
        </Text>
        <View style={styles.trustRow}>
          {TRUST_BADGES.map((badge) => (
            <View key={badge} style={styles.trustBadge}>
              <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M20 6L9 17l-5-5" />
              </Svg>
              <Text style={[styles.trustBadgeText, { color: t.dim }]}>{badge}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.quoteCard, { backgroundColor: isDark ? 'rgba(245,241,232,0.04)' : '#FFF', borderColor: t.hair }]}>
        <View style={styles.quoteCardHeader}>
          <View style={[styles.quoteIcon, { backgroundColor: t.accent }]}>
            <SparkleIcon color="#fff" size={11} />
          </View>
          <Text style={[styles.quoteLabel, { color: t.accent }]}>Mintly</Text>
        </View>
        <Text style={[styles.quoteText, { color: t.ink }]}>
          "You're running 4% over pace, mostly from a one-time Equinox renewal. Food is $92 below
          March."
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { width: 440, borderRightWidth: 0.5, padding: 40, flexDirection: 'column' },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 17, fontFamily: 'InterBold', letterSpacing: -0.4 },

  heroBlock: { flex: 1, justifyContent: 'center', paddingVertical: 40 },
  hero: { fontSize: 40, fontFamily: 'InterBold', letterSpacing: -1.4, lineHeight: 46, marginBottom: 14 },
  heroSub: { fontSize: 14.5, fontFamily: 'Inter', lineHeight: 22, maxWidth: 380 },
  trustRow: { flexDirection: 'row', gap: 14, marginTop: 22, flexWrap: 'wrap' },
  trustBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trustBadgeText: { fontSize: 11, fontFamily: 'InterSemiBold', letterSpacing: 0.4, textTransform: 'uppercase' },

  quoteCard: { padding: 18, borderRadius: 14, borderWidth: 0.5 },
  quoteCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  quoteIcon: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  quoteLabel: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.6, textTransform: 'uppercase' },
  quoteText: { fontSize: 13.5, fontFamily: 'Inter', lineHeight: 20 },
});
