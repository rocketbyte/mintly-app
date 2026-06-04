import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useColorScheme, View, ActivityIndicator, Text } from 'react-native';
import { SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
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
import { AuthStatus } from '@/types';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const segments = useSegments();
  const { setDark, bootstrapAuth, authStatus } = useAppStore();

  const [fontsLoaded] = useFonts({
    Inter: Inter_400Regular,
    InterMedium: Inter_500Medium,
    InterSemiBold: Inter_600SemiBold,
    InterBold: Inter_700Bold,
    JetBrainsMono: JetBrainsMono_400Regular,
    JetBrainsMonoMedium: JetBrainsMono_500Medium,
  });

  useEffect(() => {
    setDark(colorScheme === 'dark');
  }, [colorScheme]);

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
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAF7F2' }}>
        <ActivityIndicator size="large" color="#8B6F47" />
        <Text style={{ marginTop: 12, color: '#8A8275', fontSize: 12 }}>
          {!fontsLoaded ? 'Loading fonts…' : 'Connecting…'}
        </Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" options={{ presentation: 'fullScreenModal' }} />
        </Stack>
        <StatusBar style="auto" />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
