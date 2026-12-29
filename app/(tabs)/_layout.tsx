import { Platform, View } from 'react-native';
import { Tabs } from 'expo-router';
import { TabBar } from '@/components/navigation/TabBar';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useTheme } from '@/lib/theme';

export { PageError as ErrorBoundary } from '@/components/PageError';

const isWeb = Platform.OS === 'web';

export default function TabLayout() {
  const theme = useTheme();
  const { isDesktop } = useBreakpoint();
  const hasSidebar = isWeb && isDesktop;

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <Tabs
        // Without a history of its own the bar replaces the browser's entry, so
        // that Back leaves the sections instead of walking through them.
        backBehavior={isWeb ? 'none' : 'firstRoute'}
        tabBar={(props) => (hasSidebar ? null : <TabBar {...props} />)}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: theme.bg } }}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="transactions" />
        <Tabs.Screen name="analysis" />
        <Tabs.Screen name="budget" />
        <Tabs.Screen name="cards" />
        <Tabs.Screen name="chat" />
      </Tabs>
    </View>
  );
}
