import { Pressable, StyleSheet, View } from 'react-native';
import { Link } from 'expo-router';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { Text } from '@/components/primitives';
import { radius, space } from '@/constants/theme';
import { usePreparePlace } from '@/hooks/use-prepare-place';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { isIn, PLACES } from './destinations';

/** The bottom bar: the five places of the app. */
export function TabBar({ state }: Pick<BottomTabBarProps, 'state'>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const route = state.routes[state.index].name;
  const prepare = usePreparePlace();
  const current = route === 'index' ? '/' : `/${route}`;

  return (
    <View
      role="navigation"
      aria-label={t('nav.main')}
      style={[styles.bar, { backgroundColor: theme.card, borderTopColor: theme.hair, paddingBottom: Math.max(insets.bottom, space.xs) }]}
    >
      {PLACES.map((place) => {
        const { href, icon, label, paths } = place;
        const isOn = isIn(place, current);
        const isHere = current === paths[0];
        return (
          // A link with an address: without one, browsers ignore Enter on it.
          <Link key={label} href={href} asChild style={styles.tab}>
            <Pressable
              aria-current={isHere ? 'page' : isOn ? 'true' : undefined}
              onPressIn={() => prepare(place)}
              onHoverIn={() => prepare(place)}
              onPress={(event) => {
                if (isHere) event.preventDefault();
              }}
            >
              <View style={[styles.icon, isOn && { backgroundColor: theme.sel }]}>
                <Icon name={icon} size={22} tone={isOn ? 'accentFill' : 'dim'} soft={isOn} />
              </View>
              {/* The bar keeps its height at any text size, as the ones of the phone do. */}
              <Text
                weight={isOn ? 'bold' : 'semibold'}
                tone={isOn ? 'ink' : 'dim'}
                allowFontScaling={false}
                numberOfLines={1}
                style={styles.label}
              >
                {t(label)}
              </Text>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: space.xs, borderTopWidth: 1 },
  tab: { flex: 1, minWidth: 0, minHeight: 54, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', gap: 2 },
  icon: { minWidth: 54, paddingVertical: 5, borderRadius: radius.full, alignItems: 'center' },
  label: { fontSize: 12, lineHeight: 16 },
});
