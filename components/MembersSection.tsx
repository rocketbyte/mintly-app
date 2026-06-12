import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Colors } from '@/constants/colors';
import { useThemeColors } from '@/constants/theme';
import { useTenant } from '@/hooks/use-me';
import {
  useInviteMember,
  useRemoveMember,
  useSetBudgetVisibility,
  useWalletMembers,
} from '@/hooks/use-wallets';
import type { WalletMember } from '@/types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function confirmRemove(member: WalletMember, onConfirm: () => void) {
  const title = `Remove ${member.displayName ?? member.email}?`;
  const detail = 'They will lose access to your wallet. Their own data is not affected.';
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${detail}`)) onConfirm();
    return;
  }
  Alert.alert(title, detail, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Remove', style: 'destructive', onPress: onConfirm },
  ], { cancelable: true });
}

interface MembersSectionProps {
  isDark: boolean;
  sectionBg: string;
  ink: string;
}

/**
 * "Members & sharing" card on the Plan tab (own wallet only). Invite people
 * by email (auto-accepted for now — they need an existing account), list and
 * remove members, and control whether members see budget values.
 */
export function MembersSection({ isDark, sectionBg, ink }: MembersSectionProps) {
  const t = useThemeColors(isDark);
  const { data: members = [], isLoading } = useWalletMembers();
  const invite = useInviteMember();
  const removeMember = useRemoveMember();
  const setVisibility = useSetBudgetVisibility();
  const tenant = useTenant().data as { showBudgetToMembers?: boolean } | undefined | null;

  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);

  // Default ON per spec; the tenant payload carries the persisted value.
  const showBudget = tenant?.showBudgetToMembers !== false;
  const hasMembers = members.some((m) => m.role === 'member');

  const handleInvite = () => {
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_RE.test(trimmed)) {
      setNotice({ kind: 'error', text: 'Enter a valid email address.' });
      return;
    }
    setNotice(null);
    invite.mutate(trimmed, {
      onSuccess: (member) => {
        setEmail('');
        setNotice({ kind: 'ok', text: `${member.displayName ?? member.email} can now view your wallet.` });
      },
      onError: (err) => {
        setNotice({
          kind: 'error',
          text: err.status === 404
            ? 'No account with that email — ask them to sign up first, then invite again.'
            : 'Could not add the member. Try again.',
        });
      },
    });
  };

  return (
    <View style={[styles.section, { backgroundColor: sectionBg }]}>
      <Text style={[styles.sectionLabel, { color: Colors.muted }]}>MEMBERS & SHARING</Text>
      <Text style={[styles.helpText, { color: Colors.muted, marginTop: 0, marginBottom: 12 }]}>
        Members see your wallet exactly as you do, but cannot change anything.
      </Text>

      <View style={styles.inviteRow}>
        <TextInput
          value={email}
          onChangeText={(text) => { setEmail(text); if (notice) setNotice(null); }}
          placeholder="family@example.com"
          placeholderTextColor={Colors.muted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={handleInvite}
          style={[styles.inviteInput, { color: ink, borderColor: t.hair }]}
          accessibilityLabel="Member email"
        />
        <TouchableOpacity
          onPress={handleInvite}
          disabled={invite.isPending}
          style={[styles.inviteBtn, { backgroundColor: t.accent, opacity: invite.isPending ? 0.6 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel="Invite member"
        >
          {invite.isPending
            ? <ActivityIndicator size="small" color="#FFF" />
            : <Text style={styles.inviteBtnText}>Invite</Text>}
        </TouchableOpacity>
      </View>

      {notice && (
        <Text style={[styles.notice, { color: notice.kind === 'error' ? Colors.neg : t.accent }]}>
          {notice.text}
        </Text>
      )}

      {isLoading ? (
        <ActivityIndicator size="small" color={t.accent} style={{ marginVertical: 12 }} />
      ) : (
        members.map((member) => (
          <View key={member.id} style={[styles.memberRow, { borderBottomColor: 'rgba(0,0,0,0.05)' }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.memberName, { color: ink }]} numberOfLines={1}>
                {member.displayName ?? member.email}
              </Text>
              {member.displayName ? (
                <Text style={[styles.memberEmail, { color: Colors.muted }]} numberOfLines={1}>
                  {member.email}
                </Text>
              ) : null}
            </View>
            <View style={[styles.chip, { backgroundColor: member.role === 'owner' ? t.accent : t.hair }]}>
              <Text style={[styles.chipText, { color: member.role === 'owner' ? '#FFF' : Colors.muted }]}>
                {member.role === 'owner' ? 'Owner' : 'Member'}
              </Text>
            </View>
            {member.role === 'member' && (
              <TouchableOpacity
                onPress={() => confirmRemove(member, () => removeMember.mutate(member.id))}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${member.email}`}
              >
                <Text style={[styles.removeText, { color: Colors.neg }]}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        ))
      )}

      {hasMembers && (
        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.toggleLabel, { color: ink }]}>Show budget values to members</Text>
            <Text style={[styles.toggleSub, { color: Colors.muted }]}>
              Off: members still see balances, amounts, and progress bars — just not the budget numbers.
            </Text>
          </View>
          <Switch
            value={showBudget}
            onValueChange={(next) => setVisibility.mutate(next)}
            trackColor={{ false: '#CCC', true: Colors.accentLight }}
            thumbColor={Colors.accent}
            accessibilityLabel="Show budget values to members"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: 'InterBold',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  helpText: { fontSize: 12, fontFamily: 'Inter' },
  inviteRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  inviteInput: {
    flex: 1,
    minWidth: 0,
    height: 42,
    borderWidth: 0.5,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    fontFamily: 'Inter',
  },
  inviteBtn: {
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteBtnText: { color: '#FFF', fontSize: 14, fontFamily: 'InterSemiBold' },
  notice: { fontSize: 12, fontFamily: 'InterMedium', marginTop: 8 },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  memberName: { fontSize: 14, fontFamily: 'InterMedium' },
  memberEmail: { fontSize: 12, fontFamily: 'Inter', marginTop: 1 },
  chip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 100 },
  chipText: { fontSize: 10, fontFamily: 'InterBold', letterSpacing: 0.3 },
  removeText: { fontSize: 16, fontFamily: 'InterBold', paddingHorizontal: 4 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
  },
  toggleLabel: { fontSize: 14, fontFamily: 'InterMedium', marginBottom: 2 },
  toggleSub: { fontSize: 12, fontFamily: 'Inter' },
});
