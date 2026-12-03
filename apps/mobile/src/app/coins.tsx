import { AD_REWARD, canOpenDailyBox, challengeOverview, REWARDS } from '@fahrschule/core';
import { useAds } from '@/ads/useAds';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Header } from '@/features/Header';
import { useGoBack } from '@/features/nav';
import { RewardedAdButton } from '@/features/RewardedAdButton';
import { REASON_LABEL } from '@/features/shopMeta';
import { today, useStore } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Button, Card, Coin, ProgressBar, Screen, SectionTitle, T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

const SOURCES: [string, string][] = [
  ['Richtige Antwort', `${REWARDS.correctCoinsByDifficulty[1]}–${REWARDS.correctCoinsByDifficulty[3]} je nach Schwierigkeit (pro Frage einmal am Tag)`],
  ['Frage gefestigt', `${REWARDS.questionMastered.coins}`],
  ['Runde abgeschlossen', `${REWARDS.sessionCompleted.coins}, ohne Fehler +${REWARDS.perfectSessionBonus.coins}`],
  ['Tagesziel', `${REWARDS.dailyGoalReached.coins} und die Tagesbox`],
  ['Tages-Challenges', `15–40 je Challenge, alle drei +${REWARDS.allChallengesBonus.coins}`],
  ['Wochenziele', '60–75 je Ziel'],
  ['Simulation', `${REWARDS.examCompleted.coins}, bestanden +${REWARDS.examPassedBonus.coins}, fehlerfrei +${REWARDS.examPerfectBonus.coins}`],
  ['Schwachstelle besiegt', `${REWARDS.weaknessMastered.coins}`],
  ['Thema gemeistert', `${REWARDS.topicMastered.coins}`],
  ['Serien-Meilensteine', '10 bis 250'],
  ['Level-Aufstieg', `${REWARDS.levelUp.coins}`],
  ['Mini-Spiele', `${REWARDS.minigamePlayed.coins} je Spiel und Tag`]
];

/** Übersicht: Wie verdiene ich Coins? Challenges, Wochenziele, Quellen und Protokoll. */
export default function Coins() {
  const router = useRouter();
  const goBack = useGoBack();
  const { state } = useStore();
  const { c } = useTheme();
  const day = today();
  const ov = challengeOverview(state.challenges, state.weekly, day);
  const ledger = state.wallet.ledger.slice(-12).reverse();
  const box = canOpenDailyBox(state, day);
  const adsSupported = useAds().supported;

  return (
    <Screen>
      <Header title="Coins verdienen" onClose={goBack} icon="back" />
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <Coin size={48} />
        <View style={{ flex: 1 }}>
          <T v="h1">{state.wallet.balance.toLocaleString('de-DE')}</T>
          <T v="small" color={c.textMuted}>Insgesamt verdient: {state.wallet.lifetimeEarned.toLocaleString('de-DE')}</T>
        </View>
      </Card>
      <T v="small" color={c.textMuted}>Coins gibt es nur fürs Lernen, nicht für Geld. So ist jeder Coin ein Stück Fortschritt.</T>

      {box && <Button label="Tagesbox öffnen" icon="gift" onPress={() => router.push({ pathname: '/minigame', params: { game: 'box' } })} />}
      <RewardedAdButton />

      <SectionTitle right={<T v="small" color={c.textMuted}>{ov.daily.filter((d) => d.done).length}/{ov.daily.length}</T>}>Tages-Challenges</SectionTitle>
      {ov.daily.map((d) => (
        <Card key={d.id} style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Icon name={d.done ? 'check' : 'target'} size={20} color={d.done ? c.success : c.warn} />
            <T style={{ flex: 1 }}>{d.title}</T>
            <Coin size={18} /><T v="h3" color={c.coin}>{d.coins}</T>
          </View>
          <ProgressBar value={d.value / d.target} color={d.done ? c.success : c.warn} height={6} />
          <T v="tiny" color={c.textFaint}>{d.value} / {d.target}</T>
        </Card>
      ))}
      <T v="small" color={c.textFaint}>{ov.allBonusDone ? 'Komplett-Bonus für heute kassiert.' : `Alle drei geschafft: +${REWARDS.allChallengesBonus.coins} Bonus.`} Neue Challenges gibt es jeden Tag.</T>

      <SectionTitle right={<T v="small" color={c.textMuted}>noch {ov.weekDaysLeft} {ov.weekDaysLeft === 1 ? 'Tag' : 'Tage'}</T>}>Wochenziele</SectionTitle>
      {ov.weekly.map((g) => (
        <Card key={g.id} style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Icon name={g.done ? 'check' : 'calendar'} size={20} color={g.done ? c.success : c.primary} />
            <T style={{ flex: 1 }}>{g.title}</T>
            <Coin size={18} /><T v="h3" color={c.coin}>{g.coins}</T>
          </View>
          <ProgressBar value={g.value / g.target} color={g.done ? c.success : c.primary} height={6} />
          <T v="tiny" color={c.textFaint}>{g.value} / {g.target}</T>
        </Card>
      ))}

      <SectionTitle>So verdienst du Coins</SectionTitle>
      <Card style={{ gap: space.sm }}>
        {[...SOURCES, ...(adsSupported ? [['Video (freiwillig)', `${AD_REWARD.coins} je Video, höchstens ${AD_REWARD.maxPerWindow} in 24 Stunden`] as [string, string]] : [])].map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', gap: space.md }}>
            <T v="small" style={{ width: 130 }}>{k}</T>
            <T v="small" color={c.textMuted} style={{ flex: 1 }}>{v}</T>
          </View>
        ))}
        <T v="tiny" color={c.textFaint}>Mit dem Booster „Doppelte Coins“ und in der Fokus-Session zählt alles doppelt.</T>
      </Card>

      {ledger.length > 0 && (
        <>
          <SectionTitle>Zuletzt</SectionTitle>
          <Card style={{ gap: 6 }}>
            {ledger.map((e, i) => (
              <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T v="small" color={c.textMuted}>{REASON_LABEL[e.reason]}</T>
                <T v="small" color={e.amount > 0 ? c.success : c.danger}>{e.amount > 0 ? '+' : ''}{e.amount}</T>
              </View>
            ))}
          </Card>
        </>
      )}
      <Button label="Zum Shop" kind="outline" icon="arrow" onPress={() => router.push('/shop')} />
    </Screen>
  );
}
