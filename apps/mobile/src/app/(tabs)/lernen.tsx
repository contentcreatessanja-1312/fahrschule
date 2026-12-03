import { bank } from '@fahrschule/content';
import { analyze, type UnitStats } from '@fahrschule/core';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useStore } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Card, Pill, ProgressBar, Screen, T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

/** Themenbasiertes Lernen: jedes Thema mit Fortschritt; aufgeklappt die Lernziele zum gezielten Üben. */
export default function Lernen() {
  const router = useRouter();
  const { state } = useStore();
  const { c } = useTheme();
  const a = useMemo(() => analyze(bank, state.progress), [state.progress]);
  const [open, setOpen] = useState<string | null>(null);

  const label = (u: UnitStats) =>
    u.seen === 0 ? { t: 'Neu', col: c.textMuted, bg: c.cardRaised }
    : u.masteredShare >= 0.8 && u.errorRate <= 0.15 ? { t: 'Sicher', col: '#fff', bg: c.success }
    : u.errorRate > 0.3 ? { t: 'Schwach', col: '#fff', bg: c.warn }
    : { t: 'Im Aufbau', col: c.primary, bg: c.primarySoft };

  return (
    <Screen>
      <T v="h1">Lernen</T>
      <T color={c.textMuted}>Wähle ein Thema oder ein einzelnes Lernziel. Gefestigt ist eine Frage, wenn du sie an verschiedenen Tagen richtig beantwortet hast.</T>

      {(['grundstoff', 'zusatz_b'] as const).map((part) => (
        <View key={part} style={{ gap: space.md }}>
          <T v="h3" style={{ marginTop: space.md }}>{part === 'grundstoff' ? 'Grundstoff' : 'Zusatzstoff Klasse B'}</T>
          {bank.topics.filter((t) => t.part === part).map((t) => {
            const u = a.topics[t.id] as UnitStats;
            const l = label(u);
            const expanded = open === t.id;
            return (
              <Card key={t.id} style={{ gap: space.md }}>
                <Pressable onPress={() => setOpen(expanded ? null : t.id)} accessibilityRole="button" accessibilityState={{ expanded }} style={{ gap: space.sm }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                    <T v="h3" style={{ flex: 1 }}>{t.name}</T>
                    <Pill label={l.t} color={l.col} bg={l.bg} />
                  </View>
                  <ProgressBar value={u.masteredShare} color={c.success} />
                  <T v="small" color={c.textMuted}>{u.mastered} von {u.total} gefestigt · {u.seen} bearbeitet{u.seen ? ` · ${Math.round((1 - u.errorRate) * 100)} % Treffer` : ''}</T>
                </Pressable>
                {expanded && (
                  <View style={{ gap: space.sm }}>
                    <T v="small" color={c.textFaint}>{t.description}</T>
                    <Card onPress={() => router.push({ pathname: '/quiz', params: { mode: 'topic', topic: t.id } })} style={{ backgroundColor: c.primary, borderColor: c.primary, flexDirection: 'row', alignItems: 'center', padding: space.md }}>
                      <T v="h3" color="#fff" style={{ flex: 1 }}>Ganzes Thema üben</T>
                      <Icon name="arrow" color="#fff" />
                    </Card>
                    {bank.objectives.filter((o) => o.topic === t.id).map((o) => {
                      const ou = a.objectives[o.id] as UnitStats;
                      const ol = label(ou);
                      return (
                        <Card key={o.id} onPress={() => router.push({ pathname: '/quiz', params: { mode: 'adaptive', objective: o.id } })} style={{ backgroundColor: c.cardRaised, padding: space.md, gap: 6 }} accessibilityLabel={`Lernziel ${o.title} üben`}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                            <T style={{ flex: 1 }}>{o.title}</T>
                            <Pill label={ol.t} color={ol.col} bg={ol.bg} />
                          </View>
                          <ProgressBar value={ou.masteredShare} color={c.success} height={5} />
                        </Card>
                      );
                    })}
                  </View>
                )}
              </Card>
            );
          })}
        </View>
      ))}
    </Screen>
  );
}
