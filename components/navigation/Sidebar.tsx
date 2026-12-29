import { Pressable, StyleSheet, View } from 'react-native';
import { Link, usePathname } from 'expo-router';
import { Icon, Logo } from '@/components/icons';
import { Text } from '@/components/primitives';
import { WalletSwitcher } from '@/components/WalletSwitcher';
import { radius, space } from '@/constants/theme';
import { useUnreadAlerts } from '@/hooks/use-insights';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { isIn, OTHER_PLACES, PLACES, type Destination } from './destinations';

/** The menu beside every page on desktop web. */
export function Sidebar() {
  const theme = useTheme();
  const { t } = useTranslation();
  const unread = useUnreadAlerts();
  return (
    <View
      role="navigation"
      aria-label={t('nav.main')}
      style={[styles.sidebar, { backgroundColor: theme.bg, borderRightColor: theme.hair }]}
    >
      <View style={styles.brand}>
        <Logo />
        <Text size="title" weight="bold">
          Kualtico
        </Text>
      </View>
      <View style={styles.wallet}>
        <WalletSwitcher />
      </View>
      <View style={styles.main}>
        {PLACES.map((entry) => (
          <NavLink key={entry.label} entry={entry} />
        ))}
      </View>
      {OTHER_PLACES.map((entry) => (
        <NavLink key={entry.label} entry={entry} count={entry.label === 'nav.alerts' ? unread : 0} />
      ))}
    </View>
  );
}

/** The entry of the current section is highlighted and leads nowhere new. */
function NavLink({ entry, count = 0 }: { entry: Destination; count?: number }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const pathname = usePathname();
  const isHere = pathname === entry.paths[0];
  const isOn = isIn(entry, pathname);
  return (
    <Link
      href={entry.href}
      push
      asChild
      style={[styles.item, { backgroundColor: isOn ? theme.accentTint : 'transparent' }]}
    >
      <Pressable
        aria-current={isHere ? 'page' : isOn ? 'true' : undefined}
        onPress={(event) => {
          if (isHere) event.preventDefault();
        }}
      >
        <Icon name={entry.icon} tone={isOn ? 'accent' : 'dim'} soft={isOn} />
        <Text size="label" weight={isOn ? 'semibold' : 'medium'} tone={isOn ? 'accent' : 'ink'} style={styles.label}>
          {t(entry.label)}
        </Text>
        {count > 0 && (
          <View role="img" aria-label={t('nav.unread', { count })} style={[styles.count, { backgroundColor: theme.dangerFill }]}>
            <Text size="caption" weight="bold" tone="onDanger">
              {count}
            </Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  sidebar: { width: 232, padding: space.md, gap: 2, borderRightWidth: 1 },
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
