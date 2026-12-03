import { canOpenDailyBox, owns } from '@fahrschule/core';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Header } from '@/features/Header';
import { useGoBack } from '@/features/nav';
import { lookOf } from '@/features/shopMeta';
import { today, useStore } from '@/state/store';
import { Icon, type IconName } from '@/ui/Icon';
import { Card, IconBubble, Screen, SectionTitle, T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

interface Game { id: string; title: string; text: string; route: { pathname: '/minigame' | '/quiz'; params: Record<string, string> }; best?: (v: number) => string; soon?: boolean }

const GAMES: Game[] = [
  { id: 'game_reaktion', title: 'Reaktionstest', text: 'Bremse, sobald es rot wird. Wie lang ist dein Reaktionsweg?', route: { pathname: '/minigame', params: { game: 'reaction' } }, best: (v) => `Bestzeit ${v} ms` },
  { id: 'game_schilder_memory', title: 'Schilder-Memory', text: 'Finde Paare aus Zeichen und Bedeutung.', route: { pathname: '/minigame', params: { game: 'memory' } }, best: (v) => `Bestwert ${v} Züge` },
  { id: 'game_bremsweg_schaetzen', title: 'Bremsweg-Schätzen', text: 'Reaktionsweg, Bremsweg, Anhalteweg: Rechne mit den Faustformeln.', route: { pathname: '/minigame', params: { game: 'brake' } }, best: (v) => `Bestwert ${v}/6` },
  { id: 'mode_schilder_blitz', title: 'Schilder-Blitz', text: '60 Sekunden, so viele Zeichen wie möglich.', route: { pathname: '/quiz', params: { mode: 'signs' } }, best: (v) => `Rekord ${v}` },
  { id: 'mode_zeitrennen', title: 'Zeitrennen', text: '2 Minuten, so viele richtige Antworten wie möglich.', route: { pathname: '/quiz', params: { mode: 'race' } }, best: (v) => `Rekord ${v}` },
  { id: 'mode_ueberleben', title: 'Überlebensmodus', text: 'Drei Leben, die Fragen werden immer schwerer.', route: { pathname: '/quiz', params: { mode: 'survival' } } },
  { id: 'game_vorfahrt_puzzle', title: 'Vorfahrt-Puzzle', text: 'Wer darf zuerst fahren? Kommt bald.', route: { pathname: '/minigame', params: { game: 'none' } }, soon: true }
];

/** Mini-Spiele: Tagesbox, gekaufte Spiele und Spezialmodi mit Rekorden. */
export default function Minigames() {
  const router = useRouter();
  const goBack = useGoBack();
  const { state } = useStore();
  const { c } = useTheme();
  const day = today();
  const box = canOpenDailyBox(state, day);
  const boxDone = state.dailyBoxDay === day;
  const goalLeft = Math.max(0, state.profile.dailyGoal - (state.daily.day === day ? state.daily.answered : 0));

  return (
    <Screen>
      <Header title="Mini-Spiele" onClose={goBack} icon="back" />
      <Card onPress={box ? () => router.push({ pathname: '/minigame', params: { game: 'box' } }) : undefined}
        style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, borderColor: box ? c.coin : c.cardBorder, backgroundColor: box ? c.coinSoft : c.card }}>
        <IconBubble name="gift" color={box ? '#2a1d00' : c.coin} bg={box ? c.coin : c.coinSoft} size={56} />
        <View style={{ flex: 1 }}>
          <T v="h3">Tagesbox</T>
          <T v="small" color={c.textMuted}>{boxDone ? 'Heute schon geöffnet. Morgen wartet die nächste.' : box ? 'Bereit! Wähle eine von drei Boxen.' : `Öffnet sich mit deinem Tagesziel (noch ${goalLeft} Fragen).`}</T>
        </View>
        {box && <Icon name="arrow" color={c.coin} />}
      </Card>

      <SectionTitle>Spiele und Modi</SectionTitle>
      <T v="small" color={c.textMuted}>Jedes Spiel bringt einmal am Tag 10 Bonus-Coins.</T>
      {GAMES.map((g) => {
        const look = lookOf(g.id, 'minigame');
        const have = owns(state.wallet, g.id);
        const best = state.minigames.best[g.id];
        const go = () => (g.soon ? router.push({ pathname: '/shop', params: { tab: 'minigame' } }) : have ? router.push(g.route) : router.push({ pathname: '/shop', params: { tab: 'minigame' } }));
        return (
          <Card key={g.id} onPress={go} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }} accessibilityLabel={`${g.title}${have ? '' : ', im Shop freischalten'}`}>
            <IconBubble name={(have ? look.icon : 'lock') as IconName} color={have ? look.accent : c.coin} bg={have ? `${look.accent}33` : c.coinSoft} />
            <View style={{ flex: 1 }}>
              <T v="h3">{g.title}</T>
              <T v="small" color={c.textMuted}>{g.text}</T>
              {have && best !== undefined && g.best && <T v="tiny" color={c.success}>{g.best(best)}</T>}
              {!have && <T v="tiny" color={c.coin}>{g.soon ? 'Bald verfügbar' : 'Im Shop freischalten'}</T>}
            </View>
            <Icon name="arrow" size={18} color={c.textMuted} />
          </Card>
        );
      })}
    </Screen>
  );
}
