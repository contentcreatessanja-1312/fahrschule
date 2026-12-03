import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CelebrationOverlay } from '@/features/CelebrationOverlay';
import { StoreProvider, useStore } from '@/state/store';
import { Loading } from '@/ui/components';
import { useTheme } from '@/ui/useTheme';

function RootStack() {
  const { ready } = useStore();
  const { c } = useTheme();
  if (!ready) return <Loading />;
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="quiz" options={{ gestureEnabled: false }} />
        <Stack.Screen name="exam" options={{ gestureEnabled: false }} />
        <Stack.Screen name="readiness" />
        <Stack.Screen name="shop" />
        <Stack.Screen name="achievements" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="coins" />
        <Stack.Screen name="minigames" />
        <Stack.Screen name="minigame" options={{ gestureEnabled: false }} />
      </Stack>
      <CelebrationOverlay />
    </>
  );
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <RootStack />
    </StoreProvider>
  );
}
