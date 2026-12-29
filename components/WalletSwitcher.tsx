import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/icons';
import { ListRow, Sheet, Text } from '@/components/primitives';
import { radius, space, TOUCH } from '@/constants/theme';
import { useWalletContext } from '@/hooks/use-wallets';
import { useTheme } from '@/lib/theme';
import { leaveUnsaved } from '@/lib/unsaved';
import { useTranslation } from '@/lib/i18n';
import type { Wallet } from '@/types';

/** What a wallet is called in the app's language. */
export function useWalletName(): (wallet: Wallet | null) => string {
  const { t } = useTranslation();
  return (wallet) => {
    if (!wallet || wallet.role === 'owner') return t('wallet.myWallet');
    const owner = wallet.ownerName?.trim().split(/\s+/)[0];
    return owner ? t('wallet.ownersWallet', { owner }) : (wallet.name ?? t('wallet.sharedWallet'));
  };
}

/** Whose wallet is on screen; with more than one, a tap changes it. */
export function WalletSwitcher({ plain }: { /** Only its name, over other words. */ plain?: boolean }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { wallets, activeWallet, canSwitch, switchWallet } = useWalletContext();
  const walletName = useWalletName();
  const [isOpen, setOpen] = useState(false);
  const name = walletName(activeWallet);

  const label = (
    <Text size={plain ? 'body' : 'label'} weight="semibold" numberOfLines={2} style={styles.name}>
      {name}
    </Text>
  );
  if (!canSwitch) return <View style={plain ? styles.plain : styles.pill}>{label}</View>;

  return (
    <>
      <Pressable
        role="button"
        aria-label={`${t('wallet.switchWallet')}: ${name}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.pill, !plain && [styles.button, { backgroundColor: theme.accentTint }], pressed && styles.pressed]}
      >
        {label}
        <Icon name="down" size={16} tone="dim" />
      </Pressable>
      <Sheet visible={isOpen} onClose={() => setOpen(false)} title={t('wallet.switchWallet')}>
        <View style={{ marginHorizontal: -space.lg }}>
          {wallets.map((wallet, index) => (
            <ListRow
              key={wallet.id}
              title={walletName(wallet)}
              detail={wallet.role === 'member' && wallet.ownerName ? t('wallet.sharedBy', { owner: wallet.ownerName }) : undefined}
              start={<Icon name="person" tone="dim" />}
              end={
                <Text size="label" tone="dim">
                  {t(`wallet.${wallet.role}`)}
                </Text>
              }
              selected={wallet.id === activeWallet?.id}
              divided={index > 0}
              onPress={() => {
                setOpen(false);
                if (wallet.id !== activeWallet?.id) leaveUnsaved(t, () => switchWallet(wallet.role === 'owner' ? null : wallet.id));
              }}
            />
          ))}
        </View>
      </Sheet>
    </>
  );
}

/** Always in view while someone else's wallet is open, because nothing in it can be changed. */
export function ReadOnlyBanner() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { activeWallet, isReadOnly } = useWalletContext();
  const walletName = useWalletName();
  if (!isReadOnly) return null;
  return (
    <View style={[styles.banner, { backgroundColor: theme.accentTint }]}>
      <Icon name="lock" size={16} tone="accent" />
      <Text size="label" weight="medium" style={styles.name}>
        {t('wallet.viewingReadOnly', { name: walletName(activeWallet) })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: TOUCH, flexShrink: 1 },
  button: { paddingHorizontal: space.md, borderRadius: radius.full },
  plain: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
  name: { flexShrink: 1 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.sm },
});
