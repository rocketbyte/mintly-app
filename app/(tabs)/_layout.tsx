import { Platform, View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { Tabs, Slot, usePathname, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Svg, { Path } from 'react-native-svg';
import { Colors } from '@/constants/colors';
import { useThemeColors } from '@/constants/theme';
import { useAppStore, selectUnreadAlerts } from '@/store';
import { useAlerts } from '@/hooks/use-alerts';
import { useUpdateTheme } from '@/hooks/use-theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { ReadOnlyBanner, WalletSwitcher } from '@/components/WalletSwitcher';
import { AppTopBar } from '@/components/AppTopBar';

const Icon = ({ name, size = 18, color = 'currentColor', strokeWidth = 1.6 }: { name: string; size?: number; color?: string; strokeWidth?: number }) => {
  const paths: Record<string, React.ReactNode> = {
    home:     <Path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1V10z" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/>,
    list:     <Path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"/>,
    chat:     <Path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/>,
    bell:     <><Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/><Path d="M10 21a2 2 0 0 0 4 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"/></>,
    card:     <><Path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinejoin="round"/><Path d="M2 10h20M6 15h4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"/></>,
    chart:    <Path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"/>,
    sparkle:  <Path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"/>,
    calendar: <><Path d="M3 4h18v18H3z" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/><Path d="M16 2v4M8 2v4M3 10h18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"/></>,
    link:     <Path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/>,
    plus:     <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"/>,
    chevD:    <Path d="m6 9 6 6 6-6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>,
    settings: <><Path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" stroke={color} strokeWidth={strokeWidth} fill="none"/><Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/></>,
    moon:     <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/>,
    sun:      <><Path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"/><Path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" stroke={color} strokeWidth={strokeWidth} fill="none"/></>,
    logout:   <><Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/></>,
  };
  return <Svg width={size} height={size} viewBox="0 0 24 24">{paths[name]}</Svg>;
};

const WEB_NAV: { route: string; icon: string; labelKey: TranslationKey; badge?: boolean }[] = [
  { route: '/(tabs)/',            icon: 'home',    labelKey: 'nav.dashboard' },
  { route: '/(tabs)/transactions',icon: 'list',    labelKey: 'nav.transactions' },
  { route: '/(tabs)/cards',       icon: 'card',    labelKey: 'nav.cards' },
  { route: '/(tabs)/chat',        icon: 'sparkle', labelKey: 'nav.chatWithMintly' },
  { route: '/(tabs)/alerts',      icon: 'bell',    labelKey: 'nav.alerts', badge: true },
];

function WebLayout() {
  const isDark = useAppStore((s) => s.isDark);
  const updateTheme = useUpdateTheme();
  const signOut = useAppStore((s) => s.signOut);
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const pathname = usePathname();
  const unread = selectUnreadAlerts(useAlerts());

  const isActive = (route: string) => {
    if (route === '/(tabs)/') return pathname === '/' || pathname === '/(tabs)' || pathname === '';
    return pathname.includes(route.replace('/(tabs)', ''));
  };

  return (
    <View style={[webStyles.root, { backgroundColor: c.bg }]}>
      <View style={[webStyles.sidebar, { borderRightColor: c.hair, backgroundColor: c.bg }]}>
        <View style={webStyles.logo}>
          <View style={[webStyles.logoIcon, { backgroundColor: c.accent }]}>
            <Text style={{ color: '#FFF', fontSize: 14 }}>✦</Text>
          </View>
          <Text style={[webStyles.logoText, { color: c.ink }]}>Mintly</Text>
        </View>

        <View style={{ paddingHorizontal: 10, paddingBottom: 14 }}>
          <WalletSwitcher isDark={isDark} />
        </View>

        <View style={{ gap: 2, flex: 1 }}>
          {WEB_NAV.map((item) => {
            const on = isActive(item.route);
            return (
              <Pressable
                key={item.route}
                onPress={() => router.push(item.route as any)}
                style={[
                  webStyles.navItem,
                  { backgroundColor: on ? c.accentTint : 'transparent' },
                ]}
              >
                <Icon
                  name={item.icon}
                  size={16}
                  color={on ? c.accent : c.ink}
                  strokeWidth={on ? 2.2 : 1.6}
                />
                <Text style={[webStyles.navLabel, { color: on ? c.accent : c.ink, fontWeight: on ? '600' : '500' }]}>
                  {t(item.labelKey)}
                </Text>
                {item.badge && unread > 0 && (
                  <View style={webStyles.navBadge}>
                    <Text style={webStyles.navBadgeText}>{unread}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={{ gap: 2, marginBottom: 10 }}>
          <Pressable
            style={[webStyles.navItem]}
            onPress={() => router.push('/(tabs)/budget' as any)}
          >
            <Icon name="chart" size={16} color={c.dim} strokeWidth={1.6} />
            <Text style={[webStyles.navLabel, { color: c.dim }]}>{t('nav.plan')}</Text>
          </Pressable>
          <Pressable
            style={[webStyles.navItem]}
            onPress={() => router.push('/settings' as any)}
          >
            <Icon name="settings" size={16} color={c.dim} strokeWidth={1.6} />
            <Text style={[webStyles.navLabel, { color: c.dim }]}>{t('nav.settings')}</Text>
          </Pressable>
          <Pressable style={[webStyles.navItem]} onPress={() => updateTheme.mutate(isDark ? 'light' : 'dark')}>
            <Icon name={isDark ? 'sun' : 'moon'} size={16} color={c.dim} strokeWidth={1.6} />
            <Text style={[webStyles.navLabel, { color: c.dim }]}>{isDark ? t('nav.lightMode') : t('nav.darkMode')}</Text>
          </Pressable>
          <Pressable style={[webStyles.navItem]} onPress={() => { void signOut(); }}>
            <Icon name="logout" size={16} color={c.dim} strokeWidth={1.6} />
            <Text style={[webStyles.navLabel, { color: c.dim }]}>{t('nav.signOut')}</Text>
          </Pressable>
        </View>

      </View>

      <View style={{ flex: 1, overflow: 'hidden' }}>
        <ReadOnlyBanner isDark={isDark} />
        <Slot />
      </View>
    </View>
  );
}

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
  if (Platform.OS === 'web' && isDesktop) return <WebLayout />;
  return <MobileLayout />;
}

const webStyles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  sidebar: {
    width: 220,
    borderRightWidth: 0.5,
    padding: 14,
    paddingTop: 18,
    flexDirection: 'column',
    gap: 0,
  },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, paddingBottom: 18 },
  logoIcon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 16, fontFamily: 'InterBold', letterSpacing: -0.4 },
  navItem: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8,
    marginBottom: 2,
  },
  navLabel: { flex: 1, fontSize: 13, fontFamily: 'Inter' },
  navBadge: {
    backgroundColor: Colors.neg, borderRadius: 100,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  navBadgeText: { color: '#FFF', fontSize: 10, fontFamily: 'InterBold' },
});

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
