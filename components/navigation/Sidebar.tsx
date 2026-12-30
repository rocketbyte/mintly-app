import { Pressable, StyleSheet, View } from 'react-native';
import { Link, usePathname } from 'expo-router';
import { Icon, Logo } from '@/components/icons';
import { Text } from '@/components/primitives';
import { WalletSwitcher } from '@/components/WalletSwitcher';
import { APP_NAME } from '@/constants/brand';
import { radius, space } from '@/constants/theme';
import { useUnreadAlerts } from '@/hooks/use-insights';
import { usePreparePlace } from '@/hooks/use-prepare-place';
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
      style={[styles.sidebar, { backgroundColor: theme.bg }]}
    >
      <View style={styles.brand}>
        <Logo size={36} />
        <Text size="title" weight="bold">
          {APP_NAME}
        </Text>
      </View>
      <View style={styles.wallet}>
        <WalletSwitcher inMenu />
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
  const prepare = usePreparePlace();
  return (
    <Link
      href={entry.href}
      push
      asChild
      style={[styles.item, isOn && { backgroundColor: theme.dark ? theme.sel : theme.card, boxShadow: theme.shadow }]}
    >
      <Pressable
        aria-current={isHere ? 'page' : isOn ? 'true' : undefined}
        onHoverIn={() => prepare(entry)}
        onPressIn={() => prepare(entry)}
        onPress={(event) => {
          if (isHere) event.preventDefault();
        }}
      >
        <Icon name={entry.icon} tone={isOn ? 'accentFill' : 'dim'} soft={isOn} />
        <Text size="label" weight={isOn ? 'bold' : 'semibold'} tone={isOn ? 'ink' : 'dim'} style={styles.label}>
          {t(entry.label)}
        </Text>
        {count > 0 && (
          <View role="img" aria-label={t('nav.unread', { count })} style={[styles.count, { backgroundColor: theme.sel }]}>
            <Text size="caption" weight="bold" figures>
              {count}
            </Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  sidebar: { width: 244, paddingLeft: space.md, paddingVertical: space.lg, gap: space.xs },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.sm },
  wallet: { paddingVertical: space.sm },
  main: { flex: 1, gap: space.xs },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 46,
    paddingHorizontal: space.md,
    borderRadius: radius.control,
  },
  label: { flex: 1 },
  count: { minWidth: 24, paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.full, alignItems: 'center' },
});
