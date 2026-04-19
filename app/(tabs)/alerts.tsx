import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { CATEGORIES } from '../../constants/categories';
import { useAppStore } from '../../store';
import { Alert, PendingTransaction } from '../../types';
import { Card, fmt } from '../../components/primitives';

const ALERT_ICONS: Record<string, string> = {
  over: '⚠️',
  large: '⚡',
  low: '📉',
  tip: '💡',
};

const ALERT_COLORS: Record<string, string> = {
  over: Colors.danger,
  large: Colors.warning,
  low: Colors.info,
  tip: Colors.success,
};

export default function AlertsScreen() {
  const { isDark, alerts, pending, markAlertRead, approvePending, rejectPending } = useAppStore();

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const ink = isDark ? Colors.inkDark : Colors.ink;

  const handleApprove = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    approvePending(id);
  };

  const handleReject = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    rejectPending(id);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: ink }]}>Alerts</Text>

        {/* Pending review queue */}
        {pending.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: Colors.muted }]}>PENDING REVIEW</Text>
              <View style={[styles.badge, { backgroundColor: Colors.accent }]}>
                <Text style={styles.badgeText}>{pending.length}</Text>
              </View>
            </View>

            {pending.map((item) => (
              <PendingCard
                key={item.id}
                item={item}
                isDark={isDark}
                ink={ink}
                onApprove={() => handleApprove(item.id)}
                onReject={() => handleReject(item.id)}
              />
            ))}
          </>
        )}

        {/* Alerts */}
        <View style={[styles.sectionHeader, { marginTop: pending.length > 0 ? 8 : 0 }]}>
          <Text style={[styles.sectionTitle, { color: Colors.muted }]}>NOTIFICATIONS</Text>
        </View>

        {alerts.length === 0 ? (
          <View style={styles.empty}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>🎉</Text>
            <Text style={[styles.emptyTitle, { color: ink }]}>All clear!</Text>
            <Text style={[styles.emptySubtitle, { color: Colors.muted }]}>No alerts at the moment</Text>
          </View>
        ) : (
          alerts.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              isDark={isDark}
              ink={ink}
              onRead={() => markAlertRead(alert.id)}
            />
          ))
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const PendingCard = ({
  item,
  isDark,
  ink,
  onApprove,
  onReject,
}: {
  item: PendingTransaction;
  isDark: boolean;
  ink: string;
  onApprove: () => void;
  onReject: () => void;
}) => {
  const cat = CATEGORIES[item.category];
  const confidencePct = (item.confidence * 100).toFixed(0);

  return (
    <Card dark={isDark} style={styles.pendingCard}>
      <View style={styles.pendingHeader}>
        <View style={[styles.catTile, { backgroundColor: cat.tint }]}>
          <Text style={{ fontSize: 18 }}>{cat.emoji}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={[styles.pendingMerchant, { color: ink }]}>{item.merchant}</Text>
          <Text style={[styles.pendingMeta, { color: Colors.muted }]}>
            {item.source} · {item.when}
          </Text>
        </View>
        <Text style={[styles.pendingAmount, { color: Colors.ink }]}>{fmt(Math.abs(item.amount))}</Text>
      </View>

      <Text style={[styles.pendingSnippet, { color: Colors.muted, borderLeftColor: isDark ? '#333' : '#EEE8DF' }]} numberOfLines={2}>
        "{item.snippet}"
      </Text>

      <View style={styles.confidenceRow}>
        <View style={[styles.confBar, { backgroundColor: isDark ? '#333' : '#EEE8DF' }]}>
          <View style={[styles.confFill, { width: `${item.confidence * 100}%`, backgroundColor: item.confidence > 0.85 ? Colors.success : Colors.warning }]} />
        </View>
        <Text style={[styles.confText, { color: Colors.muted }]}>{confidencePct}% confident · {cat.label}</Text>
      </View>

      <View style={styles.pendingActions}>
        <TouchableOpacity style={[styles.rejectBtn, { borderColor: isDark ? '#444' : '#DDD' }]} onPress={onReject}>
          <Text style={[styles.rejectText, { color: Colors.muted }]}>Reject</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.approveBtn, { backgroundColor: Colors.accent }]} onPress={onApprove}>
          <Text style={styles.approveText}>✓ Approve</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
};

const AlertCard = ({
  alert,
  isDark,
  ink,
  onRead,
}: {
  alert: Alert;
  isDark: boolean;
  ink: string;
  onRead: () => void;
}) => (
  <TouchableOpacity
    onPress={onRead}
    activeOpacity={0.85}
  >
    <Card dark={isDark} style={[styles.alertCard, !alert.read ? { borderLeftWidth: 3, borderLeftColor: ALERT_COLORS[alert.kind] } : undefined]}>
      <View style={styles.alertRow}>
        <Text style={{ fontSize: 24 }}>{ALERT_ICONS[alert.kind]}</Text>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.alertTitle, { color: ink, opacity: alert.read ? 0.6 : 1 }]}>{alert.title}</Text>
          <Text style={[styles.alertBody, { color: Colors.muted }]} numberOfLines={2}>{alert.body}</Text>
        </View>
        {!alert.read && <View style={[styles.unreadDot, { backgroundColor: ALERT_COLORS[alert.kind] }]} />}
      </View>
    </Card>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 20 },
  title: {
    fontSize: 26,
    fontFamily: 'InterBold',
    letterSpacing: -0.5,
    paddingTop: 8,
    paddingBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'InterBold',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: { color: '#FFF', fontSize: 12, fontFamily: 'InterBold' },
  pendingCard: { marginBottom: 10, padding: 14 },
  pendingHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  catTile: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingMerchant: { fontSize: 15, fontFamily: 'InterSemiBold', marginBottom: 2 },
  pendingMeta: { fontSize: 12, fontFamily: 'Inter' },
  pendingAmount: { fontSize: 18, fontFamily: 'InterBold' },
  pendingSnippet: {
    fontSize: 13,
    fontFamily: 'Inter',
    lineHeight: 18,
    borderLeftWidth: 2,
    paddingLeft: 10,
    marginBottom: 10,
    fontStyle: 'italic',
  },
  confidenceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  confBar: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  confFill: { height: '100%', borderRadius: 2 },
  confText: { fontSize: 11, fontFamily: 'Inter' },
  pendingActions: { flexDirection: 'row', gap: 10 },
  rejectBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  rejectText: { fontSize: 14, fontFamily: 'InterSemiBold' },
  approveBtn: {
    flex: 2,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  approveText: { color: '#FFF', fontSize: 14, fontFamily: 'InterSemiBold' },
  alertCard: { marginBottom: 8, padding: 14 },
  alertRow: { flexDirection: 'row', alignItems: 'center' },
  alertTitle: { fontSize: 14, fontFamily: 'InterSemiBold', marginBottom: 3 },
  alertBody: { fontSize: 13, fontFamily: 'Inter', lineHeight: 18 },
  unreadDot: { width: 8, height: 8, borderRadius: 4 },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyTitle: { fontSize: 18, fontFamily: 'InterSemiBold', marginBottom: 4 },
  emptySubtitle: { fontSize: 14, fontFamily: 'Inter' },
});
