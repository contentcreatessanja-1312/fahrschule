import { bank } from '@fahrschule/content';
import { assessReadiness, type Recommendation } from '@fahrschule/core';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';
import { Header } from '@/features/Header';
import { useGoBack } from '@/features/nav';
import { today, useStore } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Button, Card, ProgressBar, Ring, Screen, T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

/** Bereitschafts-Check: grünes Licht nur, wenn alle Kriterien erfüllt sind – mit konkreten nächsten Schritten. */
export default function ReadinessScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const store = useStore();
  const { c } = useTheme();
  const day = today();
  const r = useMemo(() => assessReadiness(store.state, bank, day), [store.state, day]);
  const color = r.status === 'ready' ? c.success : r.status === 'almost' ? c.coin : c.primary;
  const title = r.status === 'ready' ? 'Grünes Licht!' : r.status === 'almost' ? 'Fast bereit' : 'Noch nicht bereit';
  const sub = r.status === 'ready'
    ? 'Du hast konstant bestanden und keine Schwachstellen mehr. Melde dich zur Prüfung an!'
    : 'Diese Schritte bringen dich am schnellsten zum grünen Licht:';

  const go = (rec: Recommendation) => {
    const a = rec.action;
    if (a.mode === 'exam') router.push('/exam');
    else if (a.mode === 'official_catalog') store.attestCatalog();
    else if (a.mode === 'objective') router.push({ pathname: '/quiz', params: { mode: 'adaptive', objective: a.objective } });
    else router.push({ pathname: '/quiz', params: { mode: a.mode } });
  };

  return (
    <Screen>
      <Header title="Bereitschafts-Check" onClose={goBack} icon="back" />
      <Card style={{ alignItems: 'center', gap: space.sm }}>
        <Ring value={r.score} size={180} stroke={14} color={color}>
          <T style={{ fontSize: 44, fontWeight: '800' }}>{Math.round(r.score * 100)}%</T>
          <T v="small" color={c.textMuted}>Bereitschaft</T>
        </Ring>
        <T v="h1" color={color}>{title}</T>
        <T color={c.textMuted} style={{ textAlign: 'center' }}>{sub}</T>
        {r.daysUntilExam !== null && r.daysUntilExam >= 0 && (
          <T v="small" color={c.textMuted}>Prüfung in {r.daysUntilExam} Tagen{r.suggestedDailyNew ? ` · Empfehlung: ${r.suggestedDailyNew} neue Fragen pro Tag` : ''}</T>
        )}
      </Card>

      {r.recommendations.map((rec, i) => (
        <Card key={i} onPress={rec.action.mode === 'official_catalog' ? undefined : () => go(rec)} style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}><T v="h3" color={c.primary}>{i + 1}</T></View>
          <View style={{ flex: 1, gap: space.sm }}>
            <T>{rec.text}</T>
            {rec.action.mode === 'official_catalog' && <Button label="Ja, habe ich geübt" kind="outline" onPress={() => go(rec)} />}
          </View>
          {rec.action.mode !== 'official_catalog' && <Icon name="arrow" size={18} color={c.textMuted} />}
        </Card>
      ))}

      <T v="h3" style={{ marginTop: space.sm }}>Kriterien</T>
      {r.criteria.map((k) => (
        <Card key={k.id} style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: k.met ? c.success : c.track, alignItems: 'center', justifyContent: 'center' }}>
              {k.met && <Icon name="check" size={14} color="#fff" />}
            </View>
            <T style={{ flex: 1 }}>{k.label}</T>
          </View>
          <ProgressBar value={k.progress} color={k.met ? c.success : c.primary} height={6} />
          <T v="small" color={c.textMuted}>{k.detail}</T>
        </Card>
      ))}
      <T v="tiny" color={c.textFaint} style={{ textAlign: 'center' }}>
        Die App übt mit eigenen Fragen. In der echten Prüfung kommen die amtlichen Fragen – deshalb gehört das zusätzliche Üben des amtlichen Katalogs zum grünen Licht.
      </T>
    </Screen>
  );
}
