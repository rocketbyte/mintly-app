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
import { useTranslation } from '@/lib/i18n';
import { useTenant } from '@/hooks/use-me';
import {
  useInviteMember,
  useRemoveMember,
  useSetBudgetVisibility,
  useWalletMembers,
} from '@/hooks/use-wallets';
import type { WalletMember } from '@/types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RemoveStrings {
  title: string;
  detail: string;
  cancel: string;
  remove: string;
}

function confirmRemove(member: WalletMember, onConfirm: () => void, s: RemoveStrings) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${s.title}\n\n${s.detail}`)) onConfirm();
    return;
  }
  Alert.alert(s.title, s.detail, [
    { text: s.cancel, style: 'cancel' },
    { text: s.remove, style: 'destructive', onPress: onConfirm },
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
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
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
      setNotice({ kind: 'error', text: t('members.enterValidEmail') });
      return;
    }
    setNotice(null);
    invite.mutate(trimmed, {
      onSuccess: (member) => {
        setEmail('');
        setNotice({ kind: 'ok', text: t('members.canNowView', { name: member.displayName ?? member.email }) });
      },
      onError: (err) => {
        setNotice({
          kind: 'error',
          text: err.status === 404 ? t('members.noAccount') : t('members.couldNotAdd'),
        });
      },
    });
  };

  return (
    <View style={[styles.section, { backgroundColor: sectionBg }]}>
      <Text style={[styles.sectionLabel, { color: Colors.muted }]}>{t('members.title')}</Text>
      <Text style={[styles.helpText, { color: Colors.muted, marginTop: 0, marginBottom: 12 }]}>
        {t('members.help')}
      </Text>

      <View style={styles.inviteRow}>
        <TextInput
          value={email}
          onChangeText={(text) => { setEmail(text); if (notice) setNotice(null); }}
          placeholder={t('members.invitePlaceholder')}
          placeholderTextColor={Colors.muted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={handleInvite}
          style={[styles.inviteInput, { color: ink, borderColor: c.hair }]}
          accessibilityLabel={t('members.memberEmail')}
        />
        <TouchableOpacity
          onPress={handleInvite}
          disabled={invite.isPending}
          style={[styles.inviteBtn, { backgroundColor: c.accent, opacity: invite.isPending ? 0.6 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel={t('members.inviteMember')}
        >
          {invite.isPending
            ? <ActivityIndicator size="small" color="#FFF" />
            : <Text style={styles.inviteBtnText}>{t('members.invite')}</Text>}
        </TouchableOpacity>
      </View>

      {notice && (
        <Text style={[styles.notice, { color: notice.kind === 'error' ? Colors.neg : c.accent }]}>
          {notice.text}
        </Text>
      )}

      {isLoading ? (
        <ActivityIndicator size="small" color={c.accent} style={{ marginVertical: 12 }} />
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
            <View style={[styles.chip, { backgroundColor: member.role === 'owner' ? c.accent : c.hair }]}>
              <Text style={[styles.chipText, { color: member.role === 'owner' ? '#FFF' : Colors.muted }]}>
                {member.role === 'owner' ? t('members.owner') : t('members.member')}
              </Text>
            </View>
            {member.role === 'member' && (
              <TouchableOpacity
                onPress={() => confirmRemove(member, () => removeMember.mutate(member.id), {
                  title: t('members.removeTitle', { name: member.displayName ?? member.email }),
                  detail: t('members.removeDetail'),
                  cancel: t('common.cancel'),
                  remove: t('members.remove'),
                })}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel={t('members.removeMember', { email: member.email })}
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
            <Text style={[styles.toggleLabel, { color: ink }]}>{t('members.showBudget')}</Text>
            <Text style={[styles.toggleSub, { color: Colors.muted }]}>
              {t('members.showBudgetSub')}
            </Text>
          </View>
          <Switch
            value={showBudget}
            onValueChange={(next) => setVisibility.mutate(next)}
            trackColor={{ false: '#CCC', true: Colors.accentLight }}
            thumbColor={Colors.accent}
            accessibilityLabel={t('members.showBudget')}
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
