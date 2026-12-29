import { Pressable, StyleSheet, View } from 'react-native';
import { Link, type Href } from 'expo-router';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/icons';
import { Text } from '@/components/primitives';
import { radius, space } from '@/constants/theme';
import { useWalletContext } from '@/hooks/use-wallets';
import { useTheme } from '@/lib/theme';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { useAppStore } from '@/store';

const TABS: { route: string; href: Href; icon: IconName; label: TranslationKey }[] = [
  { route: 'index', href: '/(tabs)', icon: 'home', label: 'nav.home' },
  { route: 'transactions', href: '/transactions', icon: 'activity', label: 'nav.activity' },
  { route: 'budget', href: '/budget', icon: 'plan', label: 'nav.plan' },
  { route: 'chat', href: '/chat', icon: 'assistant', label: 'nav.assistant' },
];
/** Add stands in the middle, for either thumb. */
const ADD_AT = 2;

/** The bottom bar: four sections, and adding a transaction from any of them. */
export function TabBar({ state }: Pick<BottomTabBarProps, 'state'>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const openSheet = useAppStore((s) => s.openTransactionSheet);
  const current = state.routes[state.index].name;

  const sections = TABS.map(({ route, href, icon, label }) => {
    const isOn = route === current;
    return (
      // A link with an address: without one, browsers ignore Enter on it.
      <Link key={route} href={href} asChild style={styles.tab}>
        <Pressable
          aria-current={isOn ? 'page' : undefined}
          onPress={(event) => {
            if (isOn) event.preventDefault();
          }}
        >
          <View style={[styles.icon, isOn && { backgroundColor: theme.accentTint }]}>
            <Icon name={icon} size={22} tone={isOn ? 'accent' : 'dim'} />
          </View>
          <BarLabel text={t(label)} isOn={isOn} />
        </Pressable>
      </Link>
    );
  });

  // Members can only look, so there is nothing for them to add.
  if (!isReadOnly) {
    sections.splice(
      ADD_AT,
      0,
      <Pressable key="add" role="button" aria-label={t('transactions.add')} onPress={() => openSheet({ mode: 'add' })} style={styles.tab}>
        <View style={[styles.icon, { backgroundColor: theme.accentFill }]}>
          <Icon name="plus" size={22} tone="onAccent" />
        </View>
        <BarLabel text={t('nav.add')} />
      </Pressable>,
    );
  }

  return (
    <View
      role="navigation"
      aria-label={t('nav.main')}
      style={[styles.bar, { backgroundColor: theme.card, borderTopColor: theme.hair, paddingBottom: Math.max(insets.bottom, space.xs) }]}
    >
      {sections}
    </View>
  );
}

/** The bar keeps its height at any text size, as the ones of the phone do. */
function BarLabel({ text, isOn = false }: { text: string; isOn?: boolean }) {
  return (
    <Text
      weight={isOn ? 'semibold' : 'medium'}
      tone={isOn ? 'accent' : 'dim'}
      allowFontScaling={false}
      numberOfLines={1}
      style={styles.label}
    >
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: space.xs, borderTopWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, minWidth: 0, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2 },
  icon: { minWidth: 44, paddingVertical: 4, borderRadius: radius.full, alignItems: 'center' },
  label: { fontSize: 12, lineHeight: 16 },
});
