import { owns } from '@fahrschule/core';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { MODES, type AppMode } from '@/features/modes';
import { useStore } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Card, IconBubble, Screen, T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

const ORDER: AppMode[] = ['adaptive', 'focus', 'quick', 'errors', 'unseen', 'free', 'signs', 'race', 'survival'];

/** Quiz-Zentrale: alle Übungsmodi und die Prüfungssimulation. */
export default function QuizHub() {
  const router = useRouter();
  const { state } = useStore();
  const { c } = useTheme();
  return (
    <Screen>
      <T v="h1">Quiz</T>
      <T color={c.textMuted}>Such dir aus, wie du heute üben willst.</T>

      <Card onPress={() => router.push('/exam')} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: c.successSoft, borderColor: c.success }} accessibilityLabel="Prüfungssimulation">
        <IconBubble name="doc" color="#c7f5d4" bg="#1d6a37" size={52} />
        <View style={{ flex: 1 }}>
          <T v="h2">Prüfungssimulation</T>
          <T v="small" color="#b8e6c6">30 Fragen · 45 Min · wie im Prüfungsraum</T>
        </View>
        <Icon name="arrow" color="#c7f5d4" />
      </Card>

      <Card onPress={() => router.push('/minigames')} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, borderColor: c.primary }} accessibilityLabel="Mini-Spiele">
        <IconBubble name="game" color={c.primary} bg={c.primarySoft} />
        <View style={{ flex: 1 }}>
          <T v="h3">Mini-Spiele und Tagesbox</T>
          <T v="small" color={c.textMuted}>Reaktionstest, Schilder-Memory, Bremsweg-Schätzen</T>
        </View>
        <Icon name="arrow" size={18} color={c.textMuted} />
      </Card>

      {ORDER.map((m) => {
        const info = MODES[m];
        const locked = (!!info.unlock && !owns(state.wallet, info.unlock)) || (!!info.consumes && !(state.wallet.inventory[info.consumes] ?? 0));
        return (
          <Card key={m} onPress={() => router.push({ pathname: '/quiz', params: { mode: m } })} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }} accessibilityLabel={`${info.title}${locked ? ', gesperrt' : ''}`}>
            <IconBubble name={locked ? 'lock' : info.icon} color={locked ? c.coin : c.primary} bg={locked ? c.coinSoft : c.primarySoft} />
            <View style={{ flex: 1 }}>
              <T v="h3">{info.title}</T>
              <T v="small" color={c.textMuted}>{locked ? 'Im Shop erhältlich · ' : ''}{info.consumes && !locked ? `Vorrat ${state.wallet.inventory[info.consumes]} · ` : ''}{info.description}</T>
            </View>
            <Icon name="arrow" size={18} color={c.textMuted} />
          </Card>
        );
      })}
    </Screen>
  );
}
