import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { BottomSheet } from '@/components/BottomSheet';
import { useThemeColors } from '@/constants/theme';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { useWalletContext } from '@/hooks/use-wallets';
import type { Wallet } from '@/types';

/** The translate function returned by `useTranslation`. */
type TFn = (key: TranslationKey, options?: Record<string, string | number | undefined>) => string;

function ChevronDown({ color }: { color: string }) {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24">
      <Path d="m6 9 6 6 6-6" stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function WalletIcon({ color }: { color: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24">
      <Path
        d="M21 12V7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16v-5M18 12a2 2 0 0 0 0 4h4v-4h-4z"
        stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

export function walletDisplayName(wallet: Wallet | null, t: TFn): string {
  if (!wallet) return t('wallet.myWallet');
  if (wallet.role === 'owner') return t('wallet.myWallet');
  const owner = wallet.ownerName?.trim().split(/\s+/)[0];
  return owner ? t('wallet.ownersWallet', { owner }) : wallet.name ?? t('wallet.sharedWallet');
}

/**
 * Pill showing the acting wallet, on every surface (native, mobile web, and —
 * via the sidebar — desktop web) so the user always knows whose data they are
 * viewing. With more than one wallet it is tappable and opens a picker sheet;
 * with a single wallet it renders as a static "My Wallet" label (no chevron,
 * no interaction).
 */
export function WalletSwitcher({ isDark }: { isDark: boolean }) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const { wallets, activeWallet, canSwitch, switchWallet } = useWalletContext();
  const [open, setOpen] = useState(false);

  const pillBg = isDark ? 'rgba(139,111,71,0.18)' : '#F3EDE2';

  // Single-wallet users get a non-interactive label — informative, no picker.
  if (!canSwitch) {
    return (
      <View style={[styles.pill, { backgroundColor: pillBg }]}>
        <WalletIcon color={c.accent} />
        <Text style={[styles.pillText, { color: c.ink }]} numberOfLines={1}>
          {walletDisplayName(activeWallet, t)}
        </Text>
      </View>
    );
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('wallet.switchWallet')}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.pill,
          { backgroundColor: pillBg, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <WalletIcon color={c.accent} />
        <Text style={[styles.pillText, { color: c.ink }]} numberOfLines={1}>
          {walletDisplayName(activeWallet, t)}
        </Text>
        <ChevronDown color={c.dim} />
      </Pressable>

      <BottomSheet visible={open} onClose={() => setOpen(false)} isDark={isDark}>
        <View style={styles.sheetContent}>
        <Text style={[styles.sheetTitle, { color: c.ink }]}>{t('wallet.switchWallet')}</Text>
        <View style={{ gap: 6 }}>
          {wallets.map((wallet) => {
            const active = wallet.id === activeWallet?.id;
            return (
              <Pressable
                key={wallet.id}
                accessibilityRole="button"
                onPress={() => {
                  setOpen(false);
                  if (!active) switchWallet(wallet.role === 'owner' ? null : wallet.id);
                }}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: active
                      ? isDark ? 'rgba(139,111,71,0.18)' : '#F3EDE2'
                      : pressed ? (isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)') : 'transparent',
                    borderColor: c.hair,
                  },
                ]}
              >
                <WalletIcon color={active ? c.accent : c.dim} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowName, { color: c.ink }]} numberOfLines={1}>
                    {walletDisplayName(wallet, t)}
                  </Text>
                  {wallet.role === 'member' && wallet.ownerName ? (
                    <Text style={[styles.rowSub, { color: c.dim }]} numberOfLines={1}>
                      {t('wallet.sharedBy', { owner: wallet.ownerName })}
                    </Text>
                  ) : null}
                </View>
                <View style={[styles.chip, { backgroundColor: wallet.role === 'owner' ? c.accent : c.hair }]}>
                  <Text style={[styles.chipText, { color: wallet.role === 'owner' ? '#FFF' : c.dim }]}>
                    {wallet.role === 'owner' ? t('wallet.owner') : t('wallet.member')}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        </View>
      </BottomSheet>
    </>
  );
}

/**
 * Persistent notice shown while viewing someone else's wallet. Members are
 * read-only by design — this is the always-visible reminder of whose data is
 * on screen.
 */
export function ReadOnlyBanner({ isDark }: { isDark: boolean }) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const { activeWallet, isReadOnly } = useWalletContext();
  if (!isReadOnly) return null;

  // Wraps its own top safe area so the layout pays the status-bar inset only
  // when the banner is actually visible; sibling SafeAreaViews below adjust
  // to zero automatically (safe-area-context measures actual intersection).
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: isDark ? 'rgba(139,111,71,0.22)' : '#F3EDE2' }}>
      <View style={[styles.banner, { borderColor: c.hair }]}>
        <WalletIcon color={c.accent} />
        <Text style={[styles.bannerText, { color: c.ink }]} numberOfLines={1}>
          {t('wallet.viewingReadOnly', { name: walletDisplayName(activeWallet, t) })}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 100,
    alignSelf: 'flex-start', maxWidth: 200,
  },
  pillText: { fontSize: 12, fontFamily: 'InterMedium', flexShrink: 1 },
  sheetContent: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 8 },
  sheetTitle: { fontSize: 16, fontFamily: 'InterBold', marginBottom: 12 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth,
  },
  rowName: { fontSize: 14, fontFamily: 'InterMedium' },
  rowSub: { fontSize: 11, fontFamily: 'Inter', marginTop: 1 },
  chip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 100 },
  chipText: { fontSize: 10, fontFamily: 'InterBold', letterSpacing: 0.3 },
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  bannerText: { fontSize: 12, fontFamily: 'InterMedium', flexShrink: 1 },
});
