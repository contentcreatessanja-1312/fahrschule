import { ACHIEVEMENTS, levelInfo } from '@fahrschule/core';
import { useRouter, type Href } from 'expo-router';
import { View } from 'react-native';
import { useStore } from '@/state/store';
import { Icon, type IconName } from '@/ui/Icon';
import { Avatar, Card, CoinPill, IconBubble, Screen, T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

export default function Mehr() {
  const router = useRouter();
  const { state } = useStore();
  const { c } = useTheme();
  const lvl = levelInfo(state.xp);
  const items: { icon: IconName; title: string; sub: string; href: Href }[] = [
    { icon: 'bag', title: 'Shop', sub: 'Power-Ups, Booster, Themes und Mini-Spiele', href: '/shop' },
    { icon: 'plus', title: 'Coins verdienen', sub: 'Challenges, Wochenziele und alle Coin-Quellen', href: '/coins' },
    { icon: 'game', title: 'Mini-Spiele', sub: 'Reaktionstest, Schilder-Memory, Bremsweg', href: '/minigames' },
    { icon: 'trophy', title: 'Abzeichen', sub: `${Object.keys(state.achievements).length} von ${ACHIEVEMENTS.length} freigeschaltet`, href: '/achievements' },
    { icon: 'shield', title: 'Bereitschafts-Check', sub: 'Bin ich bereit für die Prüfung?', href: '/readiness' },
    { icon: 'calendar', title: 'Profil und Einstellungen', sub: 'Ziel, Prüfungstermin, Datenschutz', href: '/settings' }
  ];
  return (
    <Screen>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <Avatar size={64} />
        <View style={{ flex: 1 }}>
          <T v="h2">{state.profile.name || 'Fahrschüler:in'}</T>
          <T v="small" color={c.textMuted}>Level {lvl.level} · {lvl.title}</T>
        </View>
        <CoinPill compact coins={state.wallet.balance} onPress={() => router.push('/shop')} />
      </Card>
      {items.map((it) => (
        <Card key={it.title} onPress={() => router.push(it.href)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <IconBubble name={it.icon} color={c.primary} bg={c.primarySoft} />
          <View style={{ flex: 1 }}>
            <T v="h3">{it.title}</T>
            <T v="small" color={c.textMuted}>{it.sub}</T>
          </View>
          <Icon name="arrow" size={18} color={c.textMuted} />
        </Card>
      ))}
      <T v="tiny" color={c.textFaint} style={{ textAlign: 'center', marginTop: space.md }}>
        Eigene Übungsfragen, kein amtlicher Fragenkatalog. Alle Daten bleiben auf deinem Gerät.
      </T>
    </Screen>
  );
}
