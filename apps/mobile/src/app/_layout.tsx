import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { ads } from '@/ads/ads';
import { StatusBar } from 'expo-status-bar';
import { CelebrationOverlay } from '@/features/CelebrationOverlay';
import { StoreProvider, useStore } from '@/state/store';
import { Loading } from '@/ui/components';
import { useTheme } from '@/ui/useTheme';

function RootStack() {
  const { ready, state } = useStore();
  const { c } = useTheme();
  // Werbung erst nach dem Onboarding vorbereiten: Einwilligungsabfrage (UMP), SDK, erstes Video.
  // Läuft im Hintergrund; ohne Netz oder Einwilligung passiert einfach nichts.
  useEffect(() => { if (ready && state.onboarded) void ads.init(); }, [ready, state.onboarded]);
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
