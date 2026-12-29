import { lazy, Suspense, useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { Stack, SplashScreen, useRouter, useSegments, useUnstableGlobalHref, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationTheme } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { BootstrapOverlay } from '@/components/BootstrapOverlay';
import { LaunchError } from '@/components/LaunchError';
import { Sidebar } from '@/components/navigation/Sidebar';
import { PlanChangesProvider } from '@/components/plan/PlanChanges';
import { ReadOnlyBanner } from '@/components/WalletSwitcher';
import { useBootstrapStatus } from '@/hooks/use-bootstrap-status';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useSyncLanguage } from '@/hooks/use-language';
import { useSaveTimezone } from '@/hooks/use-tenant';
import { usePageTitle } from '@/hooks/use-page-title';
import { useSyncTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/lib/i18n';
import { queryClient } from '@/lib/query-client';
import { ThemeProvider, useTheme } from '@/lib/theme';
import { useAppStore } from '@/store';
import { AuthStatus } from '@/types';

export { AppError as ErrorBoundary } from '@/components/PageError';

const Sheets = lazy(async () => {
  const [sheets] = await Promise.all([import('@/components/Sheets'), import('@/lib/i18n/later')]);
  return sheets;
});

void SplashScreen.preventAutoHideAsync();

/** Headless: what the account and the wallet have saved, kept in step with this device. */
function AccountSync() {
  useSyncLanguage();
  useSyncTheme();
  useSaveTimezone();
  return null;
}

/** The sheets that open over any page. Their code loads the first time one is needed. */
function SheetHost() {
  const isNeeded = useAppStore((s) => s.isAdding || s.transactionSheet !== null || s.payingCardId !== null);
  const [isLoaded, setLoaded] = useState(false);
  if (isNeeded && !isLoaded) setLoaded(true);
  if (!isLoaded) return null;
  return (
    <Suspense fallback={null}>
      <Sheets />
    </Suspense>
  );
}

/**
 * Navigation and launch gate. The pages are always mounted, so routing and
 * loading start at once; the overlay covers them until they can be shown.
 */
function RootNavigator({ fontsLoaded }: { fontsLoaded: boolean }) {
  const router = useRouter();
  const segments = useSegments();
  const href = useUnstableGlobalHref();
  const theme = useTheme();
  usePageTitle();
  const { language } = useTranslation();
  const { isDesktop } = useBreakpoint();
  const authStatus = useAppStore((s) => s.authStatus);
  const prefsHydrated = useAppStore((s) => s.prefsHydrated);
  const { phase, ready } = useBootstrapStatus(fontsLoaded);
  const section = segments[0] as string | undefined;

  useEffect(() => {
    if (authStatus === AuthStatus.Unknown) return;
    const { returnTo, setReturnTo } = useAppStore.getState();
    if (authStatus === AuthStatus.Unauthenticated) {
      // An address that does not exist is the same for everyone.
      if (section === '(auth)' || section === '+not-found') return;
      setReturnTo(href);
      router.replace('/(auth)');
    } else if (section === '(auth)') {
      router.replace((returnTo ?? '/(tabs)') as Href);
    } else if (returnTo) {
      // Arrived. Cleared only now, as this can run again before the page changes.
      setReturnTo(null);
    }
  }, [authStatus, section, href, router]);

  useEffect(() => {
    if (fontsLoaded && prefsHydrated) void SplashScreen.hideAsync();
  }, [fontsLoaded, prefsHydrated]);

  useEffect(() => {
    if (Platform.OS === 'web') document.documentElement.lang = language;
  }, [language]);

  const base = theme.dark ? DarkTheme : DefaultTheme;
  const hasSidebar =
    Platform.OS === 'web' &&
    isDesktop &&
    authStatus === AuthStatus.Authenticated &&
    section !== '(auth)' &&
    section !== 'onboarding';

  return (
    <NavigationTheme value={{ ...base, colors: { ...base.colors, background: theme.bg, card: theme.bg } }}>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        {hasSidebar && <Sidebar />}
        <View style={{ flex: 1, minWidth: 0 }}>
          {authStatus === AuthStatus.Authenticated && <ReadOnlyBanner />}
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="settings" options={{ animation: 'fade' }} />
            <Stack.Screen name="onboarding" options={{ presentation: 'fullScreenModal' }} />
          </Stack>
        </View>
      </View>
      <SheetHost />
      <LaunchError />
      <BootstrapOverlay phase={phase} active={!ready} />
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
    </NavigationTheme>
  );
}

export default function RootLayout() {
  const bootstrapAuth = useAppStore((s) => s.bootstrapAuth);
  const [fontsLoaded, fontError] = useFonts({
    Figtree: Figtree_400Regular,
    FigtreeMedium: Figtree_500Medium,
    FigtreeSemiBold: Figtree_600SemiBold,
    FigtreeBold: Figtree_700Bold,
  });

  useEffect(() => bootstrapAuth(), [bootstrapAuth]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AccountSync />
          {/* A browser shows text in its own font until these arrive; the phone waits for them. */}
          <PlanChangesProvider>
            <RootNavigator fontsLoaded={Platform.OS === 'web' || fontsLoaded || fontError !== null} />
          </PlanChangesProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
