import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/icons';
import { ListRow, Sheet, Text } from '@/components/primitives';
import { pressStyle } from '@/components/primitives/press';
import { CARD_PADDING, radius, space, TOUCH } from '@/constants/theme';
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

interface WalletSwitcherProps {
  /** Only its name, over other words. */
  plain?: boolean;
  /** As wide as the menu beside the pages. */
  inMenu?: boolean;
}

/** Whose wallet is on screen; with more than one, a tap changes it. */
export function WalletSwitcher({ plain, inMenu }: WalletSwitcherProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { wallets, activeWallet, canSwitch, switchWallet } = useWalletContext();
  const walletName = useWalletName();
  const [isOpen, setOpen] = useState(false);
  const anchor = useRef<View>(null);
  const name = walletName(activeWallet);

  const label = (
    <Text size={plain ? 'body' : 'label'} weight="bold" numberOfLines={2} style={[styles.name, inMenu && styles.wide]}>
      {name}
    </Text>
  );
  // Over the button and not in it, as its letters are no part of the button's name.
  const avatar = inMenu && (
    <View pointerEvents="none" style={styles.avatar}>
      <Avatar size={AVATAR} />
    </View>
  );
  const look = [styles.pill, !plain && [styles.button, { backgroundColor: theme.sel }], inMenu && styles.menu];
  if (!canSwitch) {
    return (
      <View style={plain ? styles.plain : look}>
        {label}
        {avatar}
      </View>
    );
  }

  return (
    <View style={styles.around}>
      <Pressable
        ref={anchor}
        role="button"
        aria-label={`${t('wallet.switchWallet')}: ${name}`}
        onPress={() => setOpen(true)}
        style={(state) => [look, pressStyle(state)]}
      >
        {label}
        <Icon name="down" size={16} tone="dim" />
      </Pressable>
      {avatar}
      <Sheet anchor={anchor} visible={isOpen} onClose={() => setOpen(false)} title={t('wallet.switchWallet')}>
        <View style={{ marginHorizontal: -CARD_PADDING }}>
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
    </View>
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
    <View style={[styles.banner, { backgroundColor: theme.sel }]}>
      <Icon name="lock" size={16} tone="dim" />
      <Text size="label" weight="semibold" style={styles.name}>
        {t('wallet.viewingReadOnly', { name: walletName(activeWallet) })}
      </Text>
    </View>
  );
}

const AVATAR = 30;

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: TOUCH, flexShrink: 1 },
  button: { paddingHorizontal: space.md, borderRadius: radius.full },
  menu: { minHeight: 50, borderRadius: radius.control, paddingLeft: space.md + AVATAR + space.sm },
  avatar: { position: 'absolute', left: space.md, top: 0, bottom: 0, justifyContent: 'center' },
  around: { flexShrink: 1 },
  wide: { flexGrow: 1 },
  plain: { flexShrink: 1 },
  name: { flexShrink: 1 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.sm },
});
