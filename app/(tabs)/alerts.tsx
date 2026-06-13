import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/constants/theme';
import { useAppStore } from '@/store';
import { useAlerts, useMarkAlertRead } from '@/hooks/use-alerts';
import { useTranslation, DATE_LOCALES } from '@/lib/i18n';
import { RefreshableScrollView } from '@/components/AppRefreshControl';

const ALERT_ICONS: Record<string, string> = { over: '⚠️', large: '⚡', low: '📉', tip: '💡' };
const ALERT_COLORS: Record<string, string> = {
  over: '#9A5C5C', large: '#8B6F47', low: '#C49A6C', tip: '#8B6F47',
};

export default function AlertsScreen() {
  const isDark = useAppStore((s) => s.isDark);
  const alerts = useAlerts();
  const markRead = useMarkAlertRead();
  const c = useThemeColors(isDark);
  const { t, language } = useTranslation();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]} edges={['top']}>
      <RefreshableScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.headerSub, { color: c.dim }]}>{t('alerts.inbox')}</Text>
        <Text style={[styles.headerTitle, { color: c.ink }]}>{t('alerts.title')}</Text>

        <View style={styles.sectionLabel}>
          <Text style={[styles.sectionText, { color: c.dim }]}>{t('alerts.insightsAndAlerts')}</Text>
        </View>

        {alerts.length === 0 ? (
          <View style={styles.empty}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🎉</Text>
            <Text style={[styles.emptyTitle, { color: c.ink }]}>{t('alerts.allClear')}</Text>
          </View>
        ) : (
          alerts.map((alert) => {
            const accentColor = ALERT_COLORS[alert.kind] ?? c.accent;
            return (
              <TouchableOpacity
                key={alert.id}
                style={[styles.alertCard, { backgroundColor: c.card, borderColor: c.hair }]}
                onPress={() => markRead.mutate(alert.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.alertIcon, { backgroundColor: accentColor + '22' }]}>
                  <Text style={{ fontSize: 17 }}>{ALERT_ICONS[alert.kind] ?? '🔔'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.alertTitleRow}>
                    <Text style={[styles.alertTitle, { color: c.ink, opacity: alert.read ? 0.6 : 1 }]} numberOfLines={1}>
                      {alert.title}
                    </Text>
                    <Text style={[styles.alertWhen, { color: c.dim, fontFamily: 'JetBrainsMono' }]}>
                      {new Date(alert.created_at).toLocaleDateString(DATE_LOCALES[language], { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                  <Text style={[styles.alertBody, { color: c.dim }]} numberOfLines={2}>{alert.body}</Text>
                </View>
                {!alert.read && (
                  <View style={[styles.unreadDot, { backgroundColor: accentColor }]} />
                )}
              </TouchableOpacity>
            );
          })
        )}

        <View style={{ height: 32 }} />
      </RefreshableScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 20 },
  headerSub: { fontSize: 12, fontFamily: 'InterMedium', letterSpacing: 0.5, marginBottom: 2, paddingTop: 8 },
  headerTitle: { fontSize: 26, fontFamily: 'InterBold', letterSpacing: -0.8, marginBottom: 14 },

  sectionLabel: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  sectionText: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.5 },

  alertCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 0.5,
    marginBottom: 8,
  },
  alertIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  alertTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 3 },
  alertTitle: { flex: 1, fontSize: 14, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },
  alertWhen: { fontSize: 11 },
  alertBody: { fontSize: 13, fontFamily: 'Inter', lineHeight: 18 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, marginTop: 4, flexShrink: 0 },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { fontSize: 18, fontFamily: 'InterSemiBold' },
});
