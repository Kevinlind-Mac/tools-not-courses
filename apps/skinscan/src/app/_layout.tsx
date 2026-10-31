import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initPurchases } from '../lib/purchases';
import { colors } from '../theme';

export default function RootLayout() {
  useEffect(() => {
    initPurchases().catch((e) => console.warn('[purchases] init failed', e));
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          headerStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
          headerTintColor: colors.ink,
          headerTitleStyle: { fontWeight: '600' },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="paywall" options={{ presentation: 'modal', gestureEnabled: false }} />
        <Stack.Screen name="scan" />
        <Stack.Screen name="analyzing" options={{ gestureEnabled: false, animation: 'fade' }} />
        <Stack.Screen name="result/[id]" options={{ headerShown: true, title: 'Result', headerBackTitle: 'Back' }} />
        <Stack.Screen name="history" options={{ headerShown: true, title: 'History' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
