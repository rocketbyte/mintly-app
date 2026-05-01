import { Platform, View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { Tabs, Slot, usePathname, router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { Colors } from '../../constants/colors';
import { useThemeColors } from '../../constants/theme';
import { useAppStore, selectUnreadAlerts } from '../../store';

// ── Inline SVG icons ──────────────────────────────────────────
const Icon = ({ name, size = 18, color = 'currentColor', strokeWidth = 1.6 }: { name: string; size?: number; color?: string; strokeWidth?: number }) => {
  const paths: Record<string, React.ReactNode> = {
    home:     <Path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1V10z" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/>,
    list:     <Path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"/>,
    chat:     <Path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/>,
    bell:     <><Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round"/><Path d="M10 21a2 2 0 0 0 4 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"/></>,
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

// ── Web Sidebar Layout ────────────────────────────────────────
const WEB_NAV = [
  { route: '/(tabs)/',            icon: 'home',    label: 'Dashboard' },
  { route: '/(tabs)/transactions',icon: 'list',    label: 'Transactions' },
  { route: '/(tabs)/categories',  icon: 'chart',   label: 'Categories' },
  { route: '/(tabs)/chat',        icon: 'sparkle', label: 'Chat with Mintly' },
  { route: '/(tabs)/alerts',      icon: 'bell',    label: 'Alerts', badge: true },
];

function WebLayout() {
  const { isDark, alerts, pending, toggleDark, signOut } = useAppStore();
  const t = useThemeColors(isDark);
  const pathname = usePathname();
  const unread = selectUnreadAlerts(alerts);

  const isActive = (route: string) => {
    if (route === '/(tabs)/') return pathname === '/' || pathname === '/(tabs)' || pathname === '';
    return pathname.includes(route.replace('/(tabs)', ''));
  };

  return (
    <View style={[webStyles.root, { backgroundColor: t.bg }]}>
      {/* Sidebar */}
      <View style={[webStyles.sidebar, { borderRightColor: t.hair, backgroundColor: t.bg }]}>
        {/* Logo */}
        <View style={webStyles.logo}>
          <View style={[webStyles.logoIcon, { backgroundColor: t.accent }]}>
            <Text style={{ color: '#FFF', fontSize: 14 }}>✦</Text>
          </View>
          <Text style={[webStyles.logoText, { color: t.ink }]}>Mintly</Text>
        </View>

        {/* Nav items */}
        <View style={{ gap: 2, flex: 1 }}>
          {WEB_NAV.map((item) => {
            const on = isActive(item.route);
            return (
              <Pressable
                key={item.route}
                onPress={() => router.push(item.route as any)}
                style={[
                  webStyles.navItem,
                  { backgroundColor: on ? (isDark ? 'rgba(139,111,71,0.18)' : '#F3EDE2') : 'transparent' },
                ]}
              >
                <Icon
                  name={item.icon}
                  size={16}
                  color={on ? t.accent : t.ink}
                  strokeWidth={on ? 2.2 : 1.6}
                />
                <Text style={[webStyles.navLabel, { color: on ? t.accent : t.ink, fontWeight: on ? '600' : '500' }]}>
                  {item.label}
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

        {/* Bottom utilities */}
        <View style={{ gap: 2, marginBottom: 10 }}>
          <Pressable
            style={[webStyles.navItem]}
            onPress={() => router.push('/budget-setup' as any)}
          >
            <Icon name="settings" size={16} color={t.dim} strokeWidth={1.6} />
            <Text style={[webStyles.navLabel, { color: t.dim }]}>Budget & Settings</Text>
          </Pressable>
          <Pressable style={[webStyles.navItem]} onPress={toggleDark}>
            <Icon name={isDark ? 'sun' : 'moon'} size={16} color={t.dim} strokeWidth={1.6} />
            <Text style={[webStyles.navLabel, { color: t.dim }]}>{isDark ? 'Light mode' : 'Dark mode'}</Text>
          </Pressable>
          <Pressable style={[webStyles.navItem]} onPress={() => { void signOut(); }}>
            <Icon name="logout" size={16} color={t.dim} strokeWidth={1.6} />
            <Text style={[webStyles.navLabel, { color: t.dim }]}>Sign out</Text>
          </Pressable>
        </View>

        {/* Review queue card */}
        <View style={[webStyles.reviewCard, { backgroundColor: isDark ? 'rgba(245,241,232,0.03)' : '#FFF', borderColor: t.hair }]}>
          <Text style={[webStyles.reviewLabel, { color: t.dim }]}>REVIEW QUEUE</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 4, marginBottom: 12 }}>
            <Text style={[webStyles.reviewCount, { color: t.ink }]}>{pending.length}</Text>
            <Text style={[{ fontSize: 13, color: t.dim, fontFamily: 'Inter' }]}>new</Text>
          </View>
          <Pressable
            style={[webStyles.reviewBtn, { backgroundColor: t.accent }]}
            onPress={() => router.push('/(tabs)/alerts' as any)}
          >
            <Text style={webStyles.reviewBtnText}>Review now</Text>
          </Pressable>
        </View>
      </View>

      {/* Main content */}
      <View style={{ flex: 1, overflow: 'hidden' }}>
        <Slot />
      </View>
    </View>
  );
}

// ── Mobile Tab Bar ────────────────────────────────────────────
function MobileLayout() {
  const { isDark, alerts } = useAppStore();
  const t = useThemeColors(isDark);
  const unread = selectUnreadAlerts(alerts);

  const TabIcon = ({ name, focused, color }: { name: string; focused: boolean; color: string }) => (
    <Icon name={name} size={22} color={color} strokeWidth={focused ? 2.2 : 1.6} />
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? 'rgba(14,14,14,0.92)' : 'rgba(250,247,242,0.92)',
          borderTopColor: t.hair,
          borderTopWidth: 0.5,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          paddingTop: 6,
          height: Platform.OS === 'ios' ? 84 : 64,
        },
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: isDark ? '#8C8577' : '#8A8275',
        tabBarLabelStyle: { fontSize: 10, fontFamily: 'InterMedium', marginTop: 2 },
      }}
    >
      <Tabs.Screen name="index"        options={{ title: 'Home',     tabBarIcon: (p) => <TabIcon name="home"  {...p} /> }} />
      <Tabs.Screen name="transactions" options={{ title: 'Activity', tabBarIcon: (p) => <TabIcon name="list"  {...p} /> }} />
      <Tabs.Screen name="chat"         options={{ title: 'Mintly',    tabBarIcon: (p) => <TabIcon name="chat"  {...p} /> }} />
      <Tabs.Screen name="alerts"       options={{
        title: 'Alerts',
        tabBarIcon: ({ focused, color }) => (
          <View>
            <Icon name="bell" size={22} color={color} strokeWidth={focused ? 2.2 : 1.6} />
            {unread > 0 && (
              <View style={mobileStyles.badge}>
                <Text style={mobileStyles.badgeText}>{unread}</Text>
              </View>
            )}
          </View>
        ),
      }} />
      <Tabs.Screen name="categories" options={{ title: 'You', tabBarIcon: (p) => <TabIcon name="chart" {...p} /> }} />
    </Tabs>
  );
}

export default function TabLayout() {
  if (Platform.OS === 'web') return <WebLayout />;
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
    backgroundColor: '#9A5C5C', borderRadius: 100,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  navBadgeText: { color: '#FFF', fontSize: 10, fontFamily: 'InterBold' },
  reviewCard: {
    padding: 12, borderRadius: 10, borderWidth: 0.5,
    marginTop: 8,
  },
  reviewLabel: { fontSize: 10, fontFamily: 'InterBold', letterSpacing: 0.5, textTransform: 'uppercase' },
  reviewCount: { fontSize: 22, fontFamily: 'InterBold', letterSpacing: -0.6 },
  reviewBtn: { padding: 7, borderRadius: 8, alignItems: 'center' },
  reviewBtnText: { color: '#FFF', fontSize: 12, fontFamily: 'InterSemiBold' },
});

const mobileStyles = StyleSheet.create({
  badge: {
    position: 'absolute', top: -2, right: -6,
    backgroundColor: '#9A5C5C', borderRadius: 8,
    minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2,
  },
  badgeText: { color: '#FFF', fontSize: 9, fontFamily: 'InterBold' },
});
