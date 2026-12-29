import { Pressable, StyleSheet, View } from 'react-native';
import { Link, usePathname } from 'expo-router';
import { Icon, Logo, type IconName } from '@/components/icons';
import { Text } from '@/components/primitives';
import { WalletSwitcher } from '@/components/WalletSwitcher';
import { radius, space } from '@/constants/theme';
import { useUnreadAlerts } from '@/hooks/use-insights';
import { useUpdateTheme } from '@/hooks/use-theme';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { leaveUnsaved } from '@/lib/unsaved';
import { useAppStore } from '@/store';
import { DESTINATIONS, type Destination } from './destinations';

/** The menu beside every page on desktop web. */
export function Sidebar() {
  const theme = useTheme();
  const { t } = useTranslation();
  const updateTheme = useUpdateTheme();
  const signOut = useAppStore((s) => s.signOut);
  const unread = useUnreadAlerts();
  return (
    <View
      role="navigation"
      aria-label={t('nav.main')}
      style={[styles.sidebar, { backgroundColor: theme.bg, borderRightColor: theme.hair }]}
    >
      <View style={styles.brand}>
        <Logo />
        <Text weight="bold">Kualtico</Text>
      </View>
      <View style={styles.wallet}>
        <WalletSwitcher />
      </View>
      <View style={styles.main}>
        {DESTINATIONS.map((entry) => (
          <NavLink key={entry.path} entry={entry} count={entry.path === '/alerts' ? unread : 0} />
        ))}
      </View>
      <Action
        icon={theme.dark ? 'sun' : 'moon'}
        label={t(theme.dark ? 'nav.lightMode' : 'nav.darkMode')}
        onPress={() => updateTheme.mutate(theme.dark ? 'light' : 'dark')}
      />
      <Action icon="signOut" label={t('nav.signOut')} onPress={() => leaveUnsaved(t, () => void signOut())} />
    </View>
  );
}

/** The entry of the current section is highlighted and leads nowhere new. */
function NavLink({ entry, count = 0 }: { entry: Destination; count?: number }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const pathname = usePathname();
  const isHere = pathname === entry.path;
  const isOn = isHere || (entry.path !== '/' && pathname.startsWith(`${entry.path}/`));
  return (
    <Link
      href={entry.href}
      push
      asChild
      style={[styles.item, { backgroundColor: isOn ? theme.accentTint : 'transparent' }]}
    >
      <Pressable
        aria-current={isHere ? 'page' : undefined}
        onPress={(event) => {
          if (isHere) event.preventDefault();
        }}
      >
        <Icon name={entry.icon} size={18} tone={isOn ? 'accent' : 'dim'} />
        <Text size="label" weight={isOn ? 'semibold' : 'medium'} tone={isOn ? 'accent' : 'ink'} style={styles.label}>
          {t(entry.label)}
        </Text>
        {count > 0 && (
          <View role="img" aria-label={t('nav.unread', { count })} style={[styles.count, { backgroundColor: theme.dangerFill }]}>
            <Text size="caption" weight="bold" tone="onAccent">
              {count}
            </Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

function Action({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable role="button" onPress={onPress} style={styles.item}>
      <Icon name={icon} size={18} tone="dim" />
      <Text size="label" weight="medium" style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sidebar: { width: 232, padding: space.md, gap: 2, borderRightWidth: StyleSheet.hairlineWidth },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.sm },
  wallet: { paddingHorizontal: space.sm, paddingBottom: space.sm },
  main: { flex: 1, gap: 2 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 44,
    paddingHorizontal: space.md,
    borderRadius: radius.control,
  },
  label: { flex: 1 },
  count: { minWidth: 20, paddingHorizontal: space.xs, borderRadius: radius.full, alignItems: 'center' },
});
