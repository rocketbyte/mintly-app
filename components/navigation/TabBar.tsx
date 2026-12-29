import { Pressable, StyleSheet, View } from 'react-native';
import { Link } from 'expo-router';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { Text } from '@/components/primitives';
import { radius, space } from '@/constants/theme';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { DESTINATIONS } from './destinations';

/** The bottom bar: the sections of the app. */
export function TabBar({ state }: Pick<BottomTabBarProps, 'state'>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const current = state.routes[state.index].name;

  return (
    <View
      role="navigation"
      aria-label={t('nav.main')}
      style={[styles.bar, { backgroundColor: theme.card, borderTopColor: theme.hair, paddingBottom: Math.max(insets.bottom, space.xs) }]}
    >
      {DESTINATIONS.map(({ tab, href, icon }) => {
        if (!tab) return null;
        const isOn = tab.route === current;
        return (
          // A link with an address: without one, browsers ignore Enter on it.
          <Link key={tab.route} href={href} asChild style={styles.tab}>
            <Pressable
              aria-current={isOn ? 'page' : undefined}
              onPress={(event) => {
                if (isOn) event.preventDefault();
              }}
            >
              <View style={[styles.icon, isOn && { backgroundColor: theme.accentTint }]}>
                <Icon name={icon} size={22} tone={isOn ? 'accent' : 'dim'} />
              </View>
              {/* The bar keeps its height at any text size, as the ones of the phone do. */}
              <Text
                weight={isOn ? 'semibold' : 'medium'}
                tone={isOn ? 'accent' : 'dim'}
                allowFontScaling={false}
                numberOfLines={1}
                style={styles.label}
              >
                {t(tab.label)}
              </Text>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: space.xs, borderTopWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, minWidth: 0, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2 },
  icon: { minWidth: 44, paddingVertical: 4, borderRadius: radius.full, alignItems: 'center' },
  label: { fontSize: 12, lineHeight: 16 },
});
