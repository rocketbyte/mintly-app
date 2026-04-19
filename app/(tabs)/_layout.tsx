import { Tabs } from 'expo-router';
import { Platform, View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { Colors } from '../../constants/colors';
import { useAppStore, selectUnreadAlerts } from '../../store';

// Minimal inline icons to avoid dep on @expo/vector-icons
const TabIcon = ({ name, focused, color }: { name: string; focused: boolean; color: string }) => {
  const sw = focused ? 2.2 : 1.6;
  const icons: Record<string, React.ReactNode> = {
    home: <><Path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1V10z" stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round"/></>,
    list: <><Path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke={color} strokeWidth={sw} strokeLinecap="round"/></>,
    chat: <><Path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z" stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round"/></>,
    bell: <><Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round"/><Path d="M10 21a2 2 0 0 0 4 0" stroke={color} strokeWidth={sw} strokeLinecap="round"/></>,
    chart: <><Path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke={color} strokeWidth={sw} strokeLinecap="round"/></>,
  };

  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      {icons[name]}
    </Svg>
  );
};

export default function TabLayout() {
  const { isDark, alerts } = useAppStore();
  const unread = selectUnreadAlerts(alerts);

  const bg = isDark ? '#0A0A0A' : Colors.background;
  const activeColor = Colors.accent;
  const inactiveColor = isDark ? '#666' : '#B0A898';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? 'rgba(14,14,14,0.92)' : 'rgba(250,247,242,0.92)',
          borderTopColor: isDark ? 'rgba(245,241,232,0.08)' : 'rgba(26,26,26,0.06)',
          borderTopWidth: 0.5,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          paddingTop: 6,
          height: Platform.OS === 'ios' ? 84 : 64,
        },
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,
        tabBarLabelStyle: {
          fontSize: 10,
          fontFamily: 'InterMedium',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused, color }) => <TabIcon name="home" focused={focused} color={color} />,
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: 'Activity',
          tabBarIcon: ({ focused, color }) => <TabIcon name="list" focused={focused} color={color} />,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Penny',
          tabBarIcon: ({ focused, color }) => <TabIcon name="chat" focused={focused} color={color} />,
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alerts',
          tabBarIcon: ({ focused, color }) => (
            <View>
              <TabIcon name="bell" focused={focused} color={color} />
              {unread > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unread}</Text>
                </View>
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: 'You',
          tabBarIcon: ({ focused, color }) => <TabIcon name="chart" focused={focused} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -2,
    right: -6,
    backgroundColor: Colors.danger,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontFamily: 'InterBold',
  },
});
