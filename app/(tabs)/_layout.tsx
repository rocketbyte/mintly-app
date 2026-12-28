import { Platform, View, Text, StyleSheet, Pressable } from 'react-native';
import { Tabs, Slot } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Colors } from '@/constants/colors';
import { useThemeColors } from '@/constants/theme';
import { useAppStore, selectUnreadAlerts } from '@/store';
import { useAlerts } from '@/hooks/use-alerts';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useTranslation } from '@/lib/i18n';
import { AppTopBar } from '@/components/AppTopBar';
import { WebShell } from '@/components/WebShell';

/** Screens of the tab group opened from other screens, without a tab of their own. */
const WITHOUT_TAB = ['cards'];

/**
 * Minimal text tab bar from the mint redesign: no icons — each tab is its
 * label, the active one marked by a leading accent dot (accentLight in dark
 * mode for contrast), inactive ones ink at half opacity. The bar sits on the
 * translucent glass surface with no top border, exactly as in the design.
 */
function MintTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const isDark = useAppStore((s) => s.isDark);
  const c = useThemeColors(isDark);
  const insets = useSafeAreaInsets();
  const unread = selectUnreadAlerts(useAlerts());
  const activeColor = isDark ? Colors.accentLight : Colors.accent;

  return (
    <View
      style={[
        mobileStyles.bar,
        {
          backgroundColor: isDark ? Colors.glassDark : Colors.glass,
          paddingBottom: Math.max(insets.bottom, 14),
        },
      ]}
    >
      {state.routes.map((route, index) => {
        if (WITHOUT_TAB.includes(route.name)) return null;
        const { options } = descriptors[route.key];
        const label = options.title ?? route.name;
        const focused = state.index === index;
        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name as never);
        };
        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            style={mobileStyles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
          >
            <View style={mobileStyles.tabInner}>
              {focused && <View style={[mobileStyles.activeDot, { backgroundColor: activeColor }]} />}
              <Text
                style={[
                  mobileStyles.tabLabel,
                  focused ? { color: activeColor } : { color: c.ink, opacity: 0.5 },
                ]}
                numberOfLines={1}
              >
                {label}
              </Text>
              {route.name === 'alerts' && unread > 0 && (
                <View style={mobileStyles.badge}>
                  <Text style={mobileStyles.badgeText}>{unread}</Text>
                </View>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

function MobileLayout() {
  const isDark = useAppStore((s) => s.isDark);
  const c = useThemeColors(isDark);
  const { t } = useTranslation();

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
    <AppTopBar />
    <Tabs
      // Back from Cards returns to the screen that opened it, not always to Home.
      backBehavior="history"
      tabBar={(props) => <MintTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        // Native tab transition: screens shift toward the tapped tab. ('fade' is the
        // softer cross-fade alternative; 'none' disables it.)
        animation: 'shift',
        // Paint the scene container with the theme bg so the transition doesn't
        // flash the navigator's default white background between screens.
        sceneStyle: { backgroundColor: c.bg },
      }}
    >
      <Tabs.Screen name="index"        options={{ title: t('nav.home') }} />
      <Tabs.Screen name="transactions" options={{ title: t('nav.activity') }} />
      <Tabs.Screen name="chat"         options={{ title: t('nav.mintly') }} />
      <Tabs.Screen name="alerts"       options={{ title: t('nav.alerts') }} />
      <Tabs.Screen name="budget"       options={{ title: t('nav.plan') }} />
      <Tabs.Screen name="cards"        options={{ title: t('nav.cards') }} />
    </Tabs>
    </View>
  );
}

export default function TabLayout() {
  const { isDesktop } = useBreakpoint();
  if (Platform.OS === 'web' && isDesktop) return <WebShell><Slot /></WebShell>;
  return <MobileLayout />;
}

const mobileStyles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 14,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  tabInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  activeDot: { width: 6, height: 6, borderRadius: 3 },
  tabLabel: { fontSize: 12, fontFamily: 'InterSemiBold', letterSpacing: 0.2 },
  badge: {
    position: 'absolute', top: -7, right: -14,
    backgroundColor: Colors.neg, borderRadius: 8,
    minWidth: 15, height: 15, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
  },
  badgeText: { color: '#FFF', fontSize: 9, fontFamily: 'InterBold' },
});
