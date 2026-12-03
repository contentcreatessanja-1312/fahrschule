import { bank } from '@fahrschule/content';
import { analyze, compareExam, type UnitStats } from '@fahrschule/core';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';
import { useStore } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Card, Pill, ProgressBar, Screen, SectionTitle, T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

const sec = (ms: number | null) => (ms === null ? '–' : `${Math.round(ms / 1000)} s`);

export default function Statistik() {
  const router = useRouter();
  const { state } = useStore();
  const { c } = useTheme();
  const a = useMemo(() => analyze(bank, state.progress), [state.progress]);
  const name = (id: string) => bank.objectives.find((o) => o.id === id)?.title ?? bank.topics.find((t) => t.id === id)?.name ?? id;
  const accuracy = state.stats.totalAnswers ? state.stats.totalCorrect / state.stats.totalAnswers : 0;

  return (
    <Screen>
      <T v="h1">Statistiken</T>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        <Tile label="Antworten" value={state.stats.totalAnswers.toLocaleString('de-DE')} />
        <Tile label="Trefferquote" value={`${Math.round(accuracy * 100)} %`} />
        <Tile label="Gefestigt" value={`${a.overall.mastered}/${a.overall.total}`} />
        <Tile label="Ø Zeit je Frage" value={sec(a.overall.avgTimeMs)} />
        <Tile label="Beste Serie" value={`${state.streak.best} Tage`} />
        <Tile label="Simulationen" value={`${state.stats.examsPassed}/${state.stats.examsTaken} best.`} />
      </View>

      <SectionTitle>Schwächste Lernziele</SectionTitle>
      {a.weakestObjectives.length === 0 && <T color={c.textMuted}>Noch keine Daten. Nach den ersten Runden siehst du hier, wo du ansetzen solltest.</T>}
      {a.weakestObjectives.slice(0, 5).map((u) => (
        <Card key={u.id} onPress={() => router.push({ pathname: '/quiz', params: { mode: 'adaptive', objective: u.id } })} style={{ gap: 6 }} accessibilityLabel={`${name(u.id)} üben`}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <T v="h3" style={{ flex: 1 }}>{name(u.id)}</T>
            <Icon name="arrow" size={18} color={c.textMuted} />
          </View>
          <ProgressBar value={1 - u.errorRate} color={u.errorRate > 0.3 ? c.warn : c.primary} height={6} />
          <T v="small" color={c.textMuted}>{Math.round(u.errorRate * 100)} % Fehler · {u.repetitions}× geübt · Ø {sec(u.avgTimeMs)}</T>
        </Card>
      ))}

      <SectionTitle>Themen</SectionTitle>
      <Card style={{ gap: space.md }}>
        {bank.topics.map((t) => {
          const u = a.topics[t.id] as UnitStats;
          return (
            <View key={t.id} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row' }}>
                <T style={{ flex: 1 }} numberOfLines={1}>{t.name}</T>
                <T v="small" color={c.textMuted}>{u.seen ? `${Math.round((1 - u.errorRate) * 100)} %` : 'neu'}</T>
              </View>
              <ProgressBar value={u.masteredShare} color={c.success} height={6} />
            </View>
          );
        })}
        <T v="tiny" color={c.textFaint}>Balken: gefestigter Anteil · Zahl: Trefferquote der letzten Antworten</T>
      </Card>

      <SectionTitle right={<T v="small" color={c.primary} onPress={() => router.push('/exam')}>Neue Simulation ›</T>}>Simulationen</SectionTitle>
      {state.exams.length === 0 && <T color={c.textMuted}>Noch keine Simulation. Probier eine aus, sobald du dich bereit fühlst – sie zählt auch zum Lernen.</T>}
      {state.exams.slice(-8).reverse().map((e, i) => {
        const idx = state.exams.length - 1 - i;
        const cmp = compareExam(state.exams, idx);
        return (
          <Card key={e.at} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <Pill label={e.passed ? 'bestanden' : 'nicht best.'} color="#fff" bg={e.passed ? c.success : c.danger} />
            <View style={{ flex: 1 }}>
              <T v="h3">{e.errorPoints} Fehlerpunkte</T>
              <T v="small" color={c.textMuted}>{new Date(e.at).toLocaleDateString('de-DE')} · {Math.round(e.scorePct * 100)} % richtig · {Math.round(e.durationSec / 60)} Min</T>
            </View>
            {cmp?.vsPrevious != null && <T v="h3" color={cmp.vsPrevious <= 0 ? c.success : c.danger}>{cmp.vsPrevious > 0 ? '+' : ''}{cmp.vsPrevious}</T>}
          </Card>
        );
      })}
    </Screen>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  const { c } = useTheme();
  return (
    <Card style={{ flexGrow: 1, flexBasis: 140, gap: 2 }}>
      <T v="h2">{value}</T>
      <T v="small" color={c.textMuted}>{label}</T>
    </Card>
  );
}
