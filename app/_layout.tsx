import { useEffect } from 'react';
import { Stack, useRouter, useSegments, useUnstableGlobalHref, type Href } from 'expo-router';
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
import { useBootstrapStatus } from '@/hooks/use-bootstrap-status';
import { BootstrapOverlay } from '@/components/BootstrapOverlay';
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

/**
 * Navigation shell + launch gate. Lives inside the QueryClientProvider so the
 * bootstrap status hook can start and observe the required first-paint queries.
 * The Stack is always mounted (so route gating and query dedup work); the
 * `BootstrapOverlay` covers it until the required data has settled, then fades
 * out to reveal a fully-populated first screen.
 */
function RootNavigator({ fontsLoaded }: { fontsLoaded: boolean }) {
  const router = useRouter();
  const segments = useSegments();
  const href = useUnstableGlobalHref();
  const authStatus = useAppStore((s) => s.authStatus);
  const isDark = useAppStore((s) => s.isDark);
  const prefsHydrated = useAppStore((s) => s.prefsHydrated);
  const c = useThemeColors(isDark);

  const { phase, ready } = useBootstrapStatus(fontsLoaded);

  // Theme the navigation container so transitions/mounts never flash the
  // navigator's default white background (especially noticeable in dark mode).
  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme: Theme = {
    ...base,
    colors: { ...base.colors, background: c.bg, card: c.bg },
  };

  // Route gating — runs as soon as auth resolves, before the gate opens, so the
  // correct group is mounted underneath the overlay when it fades.
  useEffect(() => {
    if (authStatus === AuthStatus.Unknown) return;
    const inAuthGroup = segments[0] === '(auth)';
    const { returnTo, setReturnTo } = useAppStore.getState();
    if (authStatus === AuthStatus.Unauthenticated && !inAuthGroup) {
      setReturnTo(href);
      router.replace('/(auth)');
    } else if (authStatus === AuthStatus.Authenticated && inAuthGroup) {
      router.replace((returnTo ?? '/(tabs)') as Href);
    } else if (authStatus === AuthStatus.Authenticated && returnTo) {
      // Arrived. Cleared only now, as this can run again before the page changes.
      setReturnTo(null);
    }
  }, [authStatus, segments]);

  // Hide the native splash only once fonts are loaded AND the persisted
  // theme/language have hydrated, so the phase-aware overlay's first frame is
  // already in the correct skin — no light→dark or wrong-language flash. The
  // overlay then holds until data settles.
  useEffect(() => {
    if (fontsLoaded && prefsHydrated) SplashScreen.hideAsync();
  }, [fontsLoaded, prefsHydrated]);

  return (
    <ThemeProvider value={navTheme}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ presentation: 'fullScreenModal' }} />
        {/* Settings is opened from the top-bar avatar (a peer action, not a
            content drill-down), so it cross-fades instead of the default
            slide-from-right — matching the soft tab transition rather than
            implying hierarchy. */}
        <Stack.Screen name="settings" options={{ animation: 'fade' }} />
      </Stack>
      <BootstrapOverlay phase={phase} active={!ready} />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const bootstrapAuth = useAppStore((s) => s.bootstrapAuth);
  const isDark = useAppStore((s) => s.isDark);
  const c = useThemeColors(isDark);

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

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: c.bg }}>
      <QueryClientProvider client={queryClient}>
        <LanguageSync />
        <ThemeSync />
        <RootNavigator fontsLoaded={fontsLoaded} />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
