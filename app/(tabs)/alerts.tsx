import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useThemeColors } from '../../constants/theme';
import { CATEGORIES } from '../../constants/categories';
import { useAppStore } from '../../store';
import { fmt } from '../../components/primitives';

const ALERT_ICONS: Record<string, string> = { over: '⚠️', large: '⚡', low: '📉', tip: '💡' };
const ALERT_COLORS: Record<string, string> = {
  over: '#9A5C5C', large: '#8B6F47', low: '#C49A6C', tip: '#8B6F47',
};

export default function AlertsScreen() {
  const { isDark, alerts, pending, markAlertRead, approvePending, rejectPending } = useAppStore();
  const t = useThemeColors(isDark);

  const handleApprove = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    approvePending(id);
  };

  const handleReject = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    rejectPending(id);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: t.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.headerSub, { color: t.dim }]}>INBOX</Text>
        <Text style={[styles.headerTitle, { color: t.ink }]}>Alerts</Text>

        {/* Pending review queue */}
        {pending.length > 0 && (
          <>
            <View style={styles.sectionLabel}>
              <Text style={{ fontSize: 12, color: t.accent }}>✦</Text>
              <Text style={[styles.sectionText, { color: t.dim }]}>CAUGHT BY PENNY · NEEDS REVIEW</Text>
            </View>

            {pending.map((p) => {
              const cat = CATEGORIES[p.category];
              return (
                <View key={p.id} style={[styles.pendingCard, { backgroundColor: t.card, borderColor: t.hair }]}>
                  {/* Header */}
                  <View style={styles.pendingHeader}>
                    <View style={[styles.tile, { backgroundColor: cat?.tint ?? '#EEE' }]}>
                      <Text style={{ fontSize: 18 }}>{cat?.emoji ?? '📦'}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.pendingMerchant, { color: t.ink }]}>{p.merchant}</Text>
                      <Text style={[styles.pendingMeta, { color: t.dim }]}>
                        {p.source} · {p.when} · {Math.round(p.confidence * 100)}% confidence
                      </Text>
                    </View>
                    <Text style={[styles.pendingAmount, { color: t.ink, fontFamily: 'JetBrainsMonoMedium' }]}>
                      {fmt(p.amount)}
                    </Text>
                  </View>

                  {/* Snippet */}
                  <View style={[styles.snippet, { backgroundColor: isDark ? 'rgba(245,241,232,0.04)' : '#FAF7F2', borderColor: t.hair }]}>
                    <Text style={[styles.snippetText, { color: t.dim }]}>"{p.snippet}"</Text>
                  </View>

                  {/* Actions */}
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={[styles.rejectBtn, { borderColor: t.hair }]}
                      onPress={() => handleReject(p.id)}
                    >
                      <Text style={{ fontSize: 12 }}>✕</Text>
                      <Text style={[styles.rejectText, { color: t.ink }]}>Reject</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.approveBtn, { backgroundColor: t.ink }]}
                      onPress={() => handleApprove(p.id)}
                    >
                      <Text style={{ fontSize: 12, color: t.bg }}>✓</Text>
                      <Text style={[styles.approveText, { color: t.bg }]}>Approve & log</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </>
        )}

        {/* Alert stream */}
        <View style={[styles.sectionLabel, { marginTop: pending.length > 0 ? 8 : 0 }]}>
          <Text style={[styles.sectionText, { color: t.dim }]}>INSIGHTS & ALERTS</Text>
        </View>

        {alerts.length === 0 ? (
          <View style={styles.empty}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🎉</Text>
            <Text style={[styles.emptyTitle, { color: t.ink }]}>All clear!</Text>
          </View>
        ) : (
          alerts.map((alert) => {
            const accentColor = ALERT_COLORS[alert.kind] ?? t.accent;
            return (
              <TouchableOpacity
                key={alert.id}
                style={[styles.alertCard, { backgroundColor: t.card, borderColor: t.hair }]}
                onPress={() => markAlertRead(alert.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.alertIcon, { backgroundColor: accentColor + '22' }]}>
                  <Text style={{ fontSize: 17 }}>{ALERT_ICONS[alert.kind] ?? '🔔'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.alertTitleRow}>
                    <Text style={[styles.alertTitle, { color: t.ink, opacity: alert.read ? 0.6 : 1 }]} numberOfLines={1}>
                      {alert.title}
                    </Text>
                    <Text style={[styles.alertWhen, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>
                      {new Date(alert.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                  <Text style={[styles.alertBody, { color: t.dim }]} numberOfLines={2}>{alert.body}</Text>
                </View>
                {!alert.read && (
                  <View style={[styles.unreadDot, { backgroundColor: accentColor }]} />
                )}
              </TouchableOpacity>
            );
          })
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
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

  // Pending
  pendingCard: { borderRadius: 18, padding: 14, marginBottom: 8, borderWidth: 0.5 },
  pendingHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  tile: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  pendingMerchant: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },
  pendingMeta: { fontSize: 11, fontFamily: 'Inter', marginTop: 1 },
  pendingAmount: { fontSize: 16, fontFamily: 'InterBold' },
  snippet: {
    padding: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 0.5,
    marginBottom: 10,
  },
  snippetText: { fontSize: 12, fontFamily: 'Inter', fontStyle: 'italic', lineHeight: 17 },
  actionRow: { flexDirection: 'row', gap: 6 },
  rejectBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, padding: 9, borderRadius: 10, borderWidth: 0.5,
  },
  rejectText: { fontSize: 13, fontFamily: 'InterSemiBold' },
  approveBtn: {
    flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, padding: 9, borderRadius: 10,
  },
  approveText: { fontSize: 13, fontFamily: 'InterSemiBold' },

  // Alerts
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
