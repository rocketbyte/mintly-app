import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { View, ActivityIndicator, Text } from 'react-native';
import { SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, DefaultTheme, DarkTheme, type Theme } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import { useThemeColors } from '@/constants/theme';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
} from '@expo-google-fonts/jetbrains-mono';
import { useAppStore } from '@/store';
import { useSyncLanguage } from '@/hooks/use-language';
import { useSyncTheme } from '@/hooks/use-theme';
import { AuthStatus } from '@/types';

SplashScreen.preventAutoHideAsync();

/**
 * Headless: pulls the saved per-account language from `/me` into the store
 * once authenticated. Lives inside the QueryClientProvider so it can read the
 * `/me` query.
 */
function LanguageSync() {
  useSyncLanguage();
  return null;
}

/**
 * Headless: pulls the saved per-account theme from `/me` into the store once
 * authenticated. Lives inside the QueryClientProvider so it can read the `/me`
 * query. The saved preference, not the OS scheme, is authoritative.
 */
function ThemeSync() {
  useSyncTheme();
  return null;
}

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const { bootstrapAuth, authStatus, isDark } = useAppStore();
  const t = useThemeColors(isDark);

  // Theme the navigation container so transitions/mounts never flash the
  // navigator's default white background (especially noticeable in dark mode).
  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme: Theme = {
    ...base,
    colors: { ...base.colors, background: t.bg, card: t.bg },
  };

  const [fontsLoaded] = useFonts({
    Inter: Inter_400Regular,
    InterMedium: Inter_500Medium,
    InterSemiBold: Inter_600SemiBold,
    InterBold: Inter_700Bold,
    JetBrainsMono: JetBrainsMono_400Regular,
    JetBrainsMonoMedium: JetBrainsMono_500Medium,
  });


  useEffect(() => {
    const unsubscribe = bootstrapAuth();
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (authStatus === AuthStatus.Unknown) return;
    const inAuthGroup = segments[0] === '(auth)';
    if (authStatus === AuthStatus.Unauthenticated && !inAuthGroup) {
      router.replace('/(auth)');
    } else if (authStatus === AuthStatus.Authenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [authStatus, segments]);

  useEffect(() => {
    if (fontsLoaded && authStatus !== AuthStatus.Unknown) SplashScreen.hideAsync();
  }, [fontsLoaded, authStatus]);

  if (!fontsLoaded || authStatus === AuthStatus.Unknown) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg }}>
        <ActivityIndicator size="large" color={t.accent} />
        <Text style={{ marginTop: 12, color: t.dim, fontSize: 12 }}>
          {!fontsLoaded ? 'Loading fonts…' : 'Connecting…'}
        </Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: t.bg }}>
      <QueryClientProvider client={queryClient}>
        <LanguageSync />
        <ThemeSync />
        <ThemeProvider value={navTheme}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="onboarding" options={{ presentation: 'fullScreenModal' }} />
            {/* Settings is opened from the top-bar avatar (a peer action, not a
                content drill-down), so it cross-fades instead of the default
                slide-from-right — matching the soft tab transition rather than
                implying hierarchy. */}
            <Stack.Screen name="settings" options={{ animation: 'fade' }} />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
