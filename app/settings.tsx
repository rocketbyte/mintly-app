import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Colors } from '@/constants/colors';
import { useThemeColors } from '@/constants/theme';
import { useAppStore } from '@/store';
import { useTranslation } from '@/lib/i18n';
import { goBack } from '@/lib/navigation';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { WebShell } from '@/components/WebShell';
import {
  AccountSection,
  AppearanceSection,
  LanguageSection,
  EmailSyncSection,
  SenderWatchlistSection,
} from '@/components/settings/sections';

/**
 * Dedicated Account & Settings screen — the home for personal/account
 * preferences (profile, appearance, language, email sync), reached from the
 * top-bar profile avatar. A pushed full-screen route (no tab bar / app top
 * bar), so it owns its own header with a back affordance. Desktop web keeps the
 * menu beside it.
 */
export default function SettingsScreen() {
  const isDark = useAppStore((s) => s.isDark);
  const c = useThemeColors(isDark);
  const { t } = useTranslation();

  const { isDesktop } = useBreakpoint();

  const screen = (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'bottom']}>
      <View style={[styles.navBar, { borderBottomColor: c.hair }]}>
        <TouchableOpacity
          onPress={goBack}
          style={styles.backBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
        >
          <Svg width={22} height={22} viewBox="0 0 24 24">
            <Path d="m15 18-6-6 6-6" stroke={Colors.accent} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
          <Text style={[styles.backText, { color: Colors.accent }]}>{t('common.back')}</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: c.ink }]}>{t('settings.title')}</Text>
        <View style={styles.navSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <AppearanceSection isDark={isDark} />
          <LanguageSection isDark={isDark} />
          <EmailSyncSection isDark={isDark} />
          <SenderWatchlistSection isDark={isDark} />
          <AccountSection isDark={isDark} />
          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );

  return Platform.OS === 'web' && isDesktop ? <WebShell>{screen}</WebShell> : screen;
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  navTitle: { fontSize: 16, fontFamily: 'InterSemiBold' },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: 80 },
  backText: { fontSize: 15, fontFamily: 'InterSemiBold' },
  navSpacer: { minWidth: 80 },
  content: { padding: 16 },
  inner: { width: '100%', maxWidth: 600, alignSelf: 'center' },
});
