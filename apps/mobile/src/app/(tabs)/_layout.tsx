import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { View } from 'react-native';
import { useStore } from '@/state/store';
import { Icon, type IconName } from '@/ui/Icon';
import { useTheme } from '@/ui/useTheme';

export default function TabLayout() {
  const { state } = useStore();
  const { c } = useTheme();
  if (!state.onboarded) return <Redirect href="/onboarding" />;

  const icon = (name: IconName) => ({ color }: { color: unknown }) => <Icon name={name} color={String(color)} size={24} fill={name === 'home' ? String(color) : undefined} />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: c.bg },
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.cardBorder, height: 72, paddingTop: 6, paddingBottom: 10 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' }
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="lernen" options={{ title: 'Lernen', tabBarIcon: icon('book') }} />
      <Tabs.Screen
        name="ueben"
        options={{
          title: 'Quiz',
          tabBarAccessibilityLabel: 'Quiz und Prüfung starten',
          tabBarIcon: () => (
            <View style={{ width: 62, height: 62, borderRadius: 31, marginTop: -26, backgroundColor: c.primary, borderWidth: 4, borderColor: c.card, alignItems: 'center', justifyContent: 'center', shadowColor: c.primary, shadowOpacity: 0.6, shadowRadius: 14, elevation: 8 }}>
              <Icon name="brain" color="#fff" size={30} />
            </View>
          )
        }}
      />
      <Tabs.Screen name="statistik" options={{ title: 'Statistiken', tabBarIcon: icon('chart') }} />
      <Tabs.Screen name="mehr" options={{ title: 'Mehr', tabBarIcon: icon('more') }} />
    </Tabs>
  );
}
