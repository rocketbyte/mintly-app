import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Colors } from '@/constants/colors';
import { useThemeColors } from '@/constants/theme';
import { useAppStore } from '@/store';
import { useTenant } from '@/hooks/use-me';
import { useWalletContext } from '@/hooks/use-wallets';
import { useGmailStatus } from '@/hooks/use-gmail-status';
import { useUnlinkGmail } from '@/hooks/use-unlink-gmail';
import { useUpdateLanguage } from '@/hooks/use-language';
import { useUpdateTheme } from '@/hooks/use-theme';
import { useSenders, useAddSender, useRemoveSender } from '@/hooks/use-senders';
import { useTranslation, SUPPORTED_LANGUAGES, LANGUAGE_LABELS } from '@/lib/i18n';
import { confirmDestructive } from '@/lib/confirm';

function CheckIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M20 6 9 17l-5-5" />
    </Svg>
  );
}

interface SectionProps {
  isDark: boolean;
}

/** Signed-in identity + sign out. Rendered last on the settings screen. */
export function AccountSection({ isDark }: SectionProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const user = useTenant().data ?? null;
  const signOut = useAppStore((s) => s.signOut);

  const handleSignOut = () => {
    confirmDestructive(t('plan.signOutConfirm'), t('plan.signOut'), t('common.cancel'), () => { void signOut(); });
  };

  return (
    <View style={[styles.section, { backgroundColor: c.card, borderColor: c.hair }]}>
      <Text style={[styles.sectionLabel, { color: Colors.muted }]}>{t('plan.account')}</Text>
      {user?.email && (
        <View style={styles.kvRow}>
          <Text style={[styles.kvLabel, { color: Colors.muted }]}>{t('plan.signedInAs')}</Text>
          <Text style={[styles.kvValue, { color: c.ink }]} numberOfLines={1}>{user.email}</Text>
        </View>
      )}
      <TouchableOpacity
        style={[styles.outlineBtn, { borderColor: c.hair }]}
        onPress={handleSignOut}
        activeOpacity={0.7}
      >
        <Text style={[styles.outlineBtnText, { color: c.ink }]}>{t('plan.signOut')}</Text>
      </TouchableOpacity>
    </View>
  );
}

/** Light/dark theme preference. */
export function AppearanceSection({ isDark }: SectionProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const updateTheme = useUpdateTheme();

  return (
    <View style={[styles.section, { backgroundColor: c.card, borderColor: c.hair }]}>
      <Text style={[styles.sectionLabel, { color: Colors.muted }]}>{t('settings.appearance')}</Text>
      <View style={styles.toggleRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.toggleLabel, { color: c.ink }]}>{t('settings.darkMode')}</Text>
          <Text style={[styles.toggleSub, { color: Colors.muted }]}>{t('settings.darkModeSub')}</Text>
        </View>
        <Switch
          value={isDark}
          onValueChange={(value) => updateTheme.mutate(value ? 'dark' : 'light')}
          trackColor={{ false: '#CCC', true: Colors.accentLight }}
          thumbColor={Colors.accent}
          accessibilityLabel={t('settings.darkMode')}
        />
      </View>
    </View>
  );
}

/** UI language picker (a personal preference; available to members too). */
export function LanguageSection({ isDark }: SectionProps) {
  const c = useThemeColors(isDark);
  const { t, language } = useTranslation();
  const updateLanguage = useUpdateLanguage();

  return (
    <View style={[styles.section, { backgroundColor: c.card, borderColor: c.hair }]}>
      <Text style={[styles.sectionLabel, { color: Colors.muted }]}>{t('plan.language')}</Text>
      {SUPPORTED_LANGUAGES.map((lang) => {
        const active = language === lang;
        return (
          <TouchableOpacity
            key={lang}
            style={styles.langRow}
            onPress={() => { if (!active) updateLanguage.mutate(lang); }}
            disabled={active || updateLanguage.isPending}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.langLabel, { color: c.ink }]}>{LANGUAGE_LABELS[lang].nativeLabel}</Text>
            {active && <CheckIcon color={Colors.accent} />}
          </TouchableOpacity>
        );
      })}
      <Text style={[styles.helpText, { color: Colors.muted }]}>{t('plan.languageHelp')}</Text>
    </View>
  );
}

/**
 * Connected email + disconnect. Owner-only and only when an account is actively
 * linked — a read-only member must never disconnect the owner's account, and
 * there's nothing to show when no account is linked.
 */
export function EmailSyncSection({ isDark }: SectionProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const gmailStatus = useGmailStatus().data ?? null;
  const unlinkGmail = useUnlinkGmail();

  if (isReadOnly || !gmailStatus?.isActive) return null;

  const handleDisconnect = () => {
    confirmDestructive(t('plan.disconnectConfirm'), t('plan.disconnect'), t('common.cancel'), () => unlinkGmail.mutate());
  };

  return (
    <View style={[styles.section, { backgroundColor: c.card, borderColor: c.hair }]}>
      <Text style={[styles.sectionLabel, { color: Colors.muted }]}>{t('plan.emailSync')}</Text>
      <View style={styles.kvRow}>
        <Text style={[styles.kvLabel, { color: Colors.muted }]}>{t('plan.connectedEmail')}</Text>
        <Text style={[styles.kvValue, { color: c.ink }]} numberOfLines={1}>{gmailStatus.email}</Text>
      </View>
      <Text style={[styles.helpText, { color: Colors.muted, marginTop: 0, marginBottom: 12 }]}>
        {t('plan.emailSyncHelp')}
      </Text>
      <TouchableOpacity
        style={[styles.outlineBtn, { borderColor: c.hair }]}
        onPress={handleDisconnect}
        disabled={unlinkGmail.isPending}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={t('plan.disconnect')}
      >
        {unlinkGmail.isPending ? (
          <ActivityIndicator color={Colors.neg} />
        ) : (
          <Text style={[styles.outlineBtnText, { color: Colors.neg }]}>{t('plan.disconnect')}</Text>
        )}
      </TouchableOpacity>
      {unlinkGmail.isError && (
        <Text style={[styles.helpText, { color: Colors.neg }]}>{t('plan.disconnectError')}</Text>
      )}
    </View>
  );
}

/**
 * The tenant's watched bank senders. Only email from these senders is analyzed
 * for transactions, so the section warns loudly when the list is empty (which
 * pauses detection entirely). Writes are owner-only; members can look but the
 * add/remove controls are hidden (the API also rejects member writes).
 */
export function SenderWatchlistSection({ isDark }: SectionProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const senders = useSenders();
  const addSender = useAddSender();
  const removeSender = useRemoveSender();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || addSender.isPending) return;
    setError(null);
    addSender.mutate(trimmed, {
      onSuccess: () => setValue(''),
      onError: (err) => {
        setError(
          (err as { status?: number }).status === 400
            ? t('senders.invalidValue')
            : t('senders.addError'),
        );
      },
    });
  };

  const list = senders.data ?? [];

  return (
    <View style={[styles.section, { backgroundColor: c.card, borderColor: c.hair }]}>
      <Text style={[styles.sectionLabel, { color: Colors.muted }]}>{t('senders.title')}</Text>
      <Text style={[styles.helpText, { color: Colors.muted, marginTop: 0, marginBottom: 12 }]}>
        {t('senders.help')}
      </Text>

      {!senders.isLoading && list.length === 0 && (
        <View style={styles.senderWarning}>
          <Text style={[styles.senderWarningText, { color: '#7A5410' }]}>
            {t('senders.emptyWarning')}
          </Text>
        </View>
      )}

      {list.map((sender) => (
        <View key={sender.id} style={[styles.senderRow, { borderBottomColor: c.hair }]}>
          <Text style={[styles.senderValue, { color: c.ink }]} numberOfLines={1}>
            {sender.value}
          </Text>
          <Text style={[styles.senderKind, { color: Colors.muted }]}>
            {sender.kind === 'domain' ? t('senders.kindDomain') : t('senders.kindAddress')}
          </Text>
          {!isReadOnly && (
            <TouchableOpacity
              onPress={() => removeSender.mutate(sender.id)}
              disabled={removeSender.isPending}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel={t('senders.remove', { value: sender.value })}
            >
              <Text style={{ color: Colors.neg, fontSize: 15 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      {!isReadOnly && (
        <>
          <View style={styles.senderAddRow}>
            <TextInput
              style={[styles.senderInput, { color: c.ink, borderColor: c.hair }]}
              placeholder={t('senders.placeholder')}
              placeholderTextColor={Colors.muted}
              value={value}
              onChangeText={(text) => { setValue(text); if (error) setError(null); }}
              onSubmitEditing={submit}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              accessibilityLabel={t('senders.placeholder')}
            />
            <TouchableOpacity
              style={[styles.senderAddBtn, { backgroundColor: Colors.accent, opacity: value.trim() ? 1 : 0.5 }]}
              onPress={submit}
              disabled={!value.trim() || addSender.isPending}
              accessibilityRole="button"
              accessibilityLabel={t('senders.add')}
            >
              {addSender.isPending ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <Text style={styles.senderAddBtnText}>{t('senders.add')}</Text>
              )}
            </TouchableOpacity>
          </View>
          {error && <Text style={[styles.helpText, { color: Colors.neg }]}>{error}</Text>}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  sectionLabel: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 },
  helpText: { fontSize: 12, fontFamily: 'Inter', marginTop: 10 },
  kvRow: { marginBottom: 14 },
  kvLabel: { fontSize: 11, fontFamily: 'InterSemiBold', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 4 },
  kvValue: { fontSize: 14, fontFamily: 'InterMedium' },
  outlineBtn: { height: 44, borderRadius: 12, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  outlineBtnText: { fontSize: 14, fontFamily: 'InterSemiBold' },
  langRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  langLabel: { fontSize: 15, fontFamily: 'InterMedium' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  toggleLabel: { fontSize: 14, fontFamily: 'InterMedium', marginBottom: 2 },
  toggleSub: { fontSize: 12, fontFamily: 'Inter' },
  senderWarning: {
    backgroundColor: 'rgba(192,126,13,0.14)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  senderWarningText: { fontSize: 12, fontFamily: 'InterMedium', lineHeight: 17 },
  senderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
  },
  senderValue: { flex: 1, fontSize: 14, fontFamily: 'InterMedium' },
  senderKind: { fontSize: 11, fontFamily: 'Inter', textTransform: 'lowercase' },
  senderAddRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  senderInput: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 0.5,
    paddingHorizontal: 12,
    fontSize: 14,
    fontFamily: 'Inter',
  },
  senderAddBtn: {
    height: 40,
    borderRadius: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  senderAddBtnText: { color: '#FFF', fontSize: 13, fontFamily: 'InterSemiBold' },
});
