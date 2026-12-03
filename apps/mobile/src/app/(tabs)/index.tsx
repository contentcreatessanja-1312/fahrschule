import { bank } from '@fahrschule/content';
import { analyze, assessReadiness, canOpenDailyBox, challengeOverview, deriveSettings, effectActive, levelInfo, type UnitStats } from '@fahrschule/core';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';
import { remaining } from '@/features/shopMeta';
import { today, useStore } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Avatar, Button, Card, CoinPill, IconBubble, ProgressBar, Ring, Screen, T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

const STATUS_TEXT = {
  ready: { label: 'Grünes Licht!', sub: 'Du bist bereit für die Prüfung.' },
  almost: { label: 'Fast geschafft', sub: 'Nur noch wenige Schritte.' },
  not_ready: { label: 'Auf dem Weg', sub: 'Noch nicht bereit – weiter so.' }
} as const;

function headline(score: number, answers: number) {
  if (answers === 0) return { title: 'Los geht’s!', sub: 'Starte mit deinem ersten Tagesquiz.' };
  if (score >= 0.9) return { title: 'Fast am Ziel', sub: 'Starke Leistung! Du bist auf einem ', em: 'sehr guten Weg.' };
  if (score >= 0.5) return { title: 'Bereit für den nächsten Schritt?', sub: 'Gute Arbeit! Du bist auf einem ', em: 'guten Weg.' };
  return { title: 'Schön, dass du da bist', sub: 'Jede Frage bringt dich ', em: 'ein Stück weiter.' };
}

export default function Home() {
  const router = useRouter();
  const { state } = useStore();
  const { c } = useTheme();
  const day = today();
  const settings = deriveSettings(state.profile);
  const readiness = useMemo(() => assessReadiness(state, bank, day), [state, day]);
  const analysis = useMemo(() => analyze(bank, state.progress), [state.progress]);
  const lvl = levelInfo(state.xp);
  const head = headline(readiness.score, state.stats.totalAnswers);
  const status = STATUS_TEXT[readiness.status];

  // Schwächste bereits geübte Themen
  const weakTopics = Object.values(analysis.topics)
    .filter((t): t is UnitStats => !!t && t.seen > 0 && t.errorRate > 0)
    .sort((a, b) => b.weakness - a.weakness)
    .slice(0, 2);
  const topicName = (id: string) => bank.topics.find((t) => t.id === id)?.name ?? id;

  // Serie: letzte 7 Tage, aktiv wenn innerhalb der aktuellen Serie
  const s = state.streak;
  const alive = s.lastActiveDay !== null && s.lastActiveDay >= day - 1;
  const dots = Array.from({ length: 7 }, (_, i) => {
    const d = day - 6 + i;
    return alive && s.lastActiveDay !== null && d <= s.lastActiveDay && d > s.lastActiveDay - s.current;
  });
  const dailyDone = state.daily.day === day ? state.daily.answered : 0;
  const now = Date.now();
  const boosts = [
    { key: 'coins', label: '2× Coins', until: state.effects.coinsUntil, color: c.coin },
    { key: 'xp', label: '2× XP', until: state.effects.xpUntil, color: c.warn },
    { key: 'mentor', label: 'Mentor', until: state.effects.mentorUntil, color: c.success }
  ].filter((b) => b.until > now);
  const challenges = challengeOverview(state.challenges, state.weekly, day);
  const boxReady = canOpenDailyBox(state, day);
  const mentor = effectActive(state, 'mentor', now);

  return (
    <Screen>
      {/* Kopfzeile */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, flexShrink: 1 }}>
          <Avatar />
          <View style={{ flexShrink: 1 }}>
            <T v="h2" numberOfLines={1}>Hi{state.profile.name ? `, ${state.profile.name}` : '!'}</T>
            <T v="small" color={c.textMuted}>Dein Weg zum Führerschein.</T>
          </View>
        </View>
        <CoinPill coins={state.wallet.balance} onPress={() => router.push('/shop')} />
      </View>

      <View style={{ marginTop: space.sm }}>
        <T v="h1">{head.title}</T>
        <T color={c.textMuted} style={{ marginTop: 4 }}>
          {head.sub}{'em' in head && <T color={c.primary}>{head.em}</T>}
          {readiness.daysUntilExam !== null && readiness.daysUntilExam >= 0 && ` Noch ${readiness.daysUntilExam} Tage bis zur Prüfung.`}
        </T>
      </View>

      {boosts.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {boosts.map((b) => (
            <View key={b.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: b.color }}>
              <Icon name={b.key === 'mentor' ? 'mentor' : 'bolt'} size={14} color={b.color} />
              <T v="small" color={b.color}>{b.label} · {remaining(b.until, now)}</T>
            </View>
          ))}
        </View>
      )}

      {boxReady && (
        <Card onPress={() => router.push({ pathname: '/minigame', params: { game: 'box' } })} accessibilityLabel="Tagesbox öffnen"
          style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, borderColor: c.coin, backgroundColor: c.coinSoft }}>
          <IconBubble name="gift" color="#2a1d00" bg={c.coin} size={48} />
          <View style={{ flex: 1 }}>
            <T v="h3">Deine Tagesbox ist bereit</T>
            <T v="small" color={c.textMuted}>Tagesziel geschafft: Coins oder Power-Up abholen.</T>
          </View>
          <Icon name="arrow" color={c.coin} />
        </Card>
      )}

      {/* Serie und Level */}
      <Card style={{ flexDirection: 'row', gap: space.md }}>
        <View style={{ flex: 1, gap: space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Icon name="flame" color={c.primary} size={30} />
            <T style={{ fontSize: 30, fontWeight: '800' }}>{alive ? s.current : 0}</T>
            <T v="small" color={c.textMuted} style={{ flexShrink: 1 }}>Tage in Folge</T>
          </View>
          <View style={{ flexDirection: 'row', gap: 4, flexWrap: 'wrap' }} accessibilityLabel="Lerntage der letzten Woche">
            {dots.map((on, i) => (
              <View key={i} style={{ width: 15, height: 15, borderRadius: 8, backgroundColor: on ? c.primary : c.track, alignItems: 'center', justifyContent: 'center' }}>
                {on && <Icon name="check" size={11} color="#fff" />}
              </View>
            ))}
          </View>
        </View>
        <View style={{ width: 1, backgroundColor: c.cardBorder }} />
        <View style={{ flex: 1, gap: space.sm, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Icon name="star" color={c.warn} size={26} />
            <T v="h2">Level {lvl.level}</T>
          </View>
          <T v="small" color={c.textMuted}>{lvl.title} · noch {lvl.xpForNext - lvl.xpIntoLevel} XP</T>
          <ProgressBar value={lvl.progress} height={10} />
        </View>
      </Card>

      {/* Bereitschaft */}
      <Card onPress={() => router.push('/readiness')} accessibilityLabel={`Gesamtbereitschaft ${Math.round(readiness.score * 100)} Prozent, ${status.label}. Details öffnen.`} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <Ring value={readiness.score} size={210} stroke={16} warnShare={readiness.status === 'ready' ? 0 : Math.min(0.08, readiness.score)} color={readiness.status === 'ready' ? c.success : c.primary}>
          <T v="small" color={c.textMuted}>Gesamtbereitschaft</T>
          <T style={{ fontSize: 54, fontWeight: '800', letterSpacing: -1 }}>{Math.round(readiness.score * 100)}%</T>
          <T v="h3" color={readiness.status === 'ready' ? c.success : c.primary}>{status.label}</T>
          <T v="small" color={c.textMuted}>{status.sub}</T>
        </Ring>
        <View style={{ flex: 1, alignItems: 'center', gap: space.sm }}>
          <Icon name="shield" size={40} color={readiness.status === 'ready' ? c.success : c.primary} />
          <T v="small" color={c.textMuted} style={{ textAlign: 'center' }}>
            {readiness.criteria.filter((x) => x.met).length} von {readiness.criteria.length} Kriterien erfüllt
          </T>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        {/* Tagesquiz */}
        <Card style={{ flex: 1, minWidth: 220, gap: space.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Icon name="calendar" color={c.primary} />
            <T v="h3">Tagesquiz empfohlen</T>
          </View>
          <T color={c.textMuted}>{settings.sessionSize} Fragen, abgestimmt auf deine Schwachstellen</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Icon name="clock" size={18} color={c.textMuted} />
            <T v="small" color={c.textMuted}>ca. {Math.max(3, Math.round(settings.sessionSize * 0.6))} Min · heute {Math.min(dailyDone, state.profile.dailyGoal)}/{state.profile.dailyGoal}</T>
          </View>
          <ProgressBar value={dailyDone / state.profile.dailyGoal} color={state.daily.goalReached && state.daily.day === day ? c.success : c.primary} height={6} />
          <Button label="Jetzt starten" icon="arrow" onPress={() => router.push({ pathname: '/quiz', params: { mode: state.stats.totalAnswers ? 'adaptive' : settings.firstMode === 'exam' ? 'adaptive' : settings.firstMode } })} />
        </Card>

        {/* Schwache Themen */}
        <Card style={{ flex: 1, minWidth: 220, gap: space.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Icon name="target" color={c.warn} />
            <T v="h3" style={{ flex: 1 }}>Schwache Themen</T>
            {weakTopics.length > 0 && <View style={{ backgroundColor: c.warn, borderRadius: 12, minWidth: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}><T v="tiny">{weakTopics.length}</T></View>}
          </View>
          {weakTopics.length === 0 && <T v="small" color={c.textMuted}>Noch keine Schwachstellen erkannt. Beantworte ein paar Fragen, dann zeigt die App dir, wo du ansetzen solltest.</T>}
          {weakTopics.map((t) => {
            const acc = 1 - t.errorRate;
            return (
              <Card key={t.id} onPress={() => router.push({ pathname: '/quiz', params: { mode: 'topic', topic: t.id } })} style={{ padding: space.sm, flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: c.cardRaised }} accessibilityLabel={`${topicName(t.id)} üben, Trefferquote ${Math.round(acc * 100)} Prozent`}>
                <IconBubble name="target" color="#fff" bg={c.warn} size={40} />
                <View style={{ flex: 1 }}>
                  <T v="h3" numberOfLines={1}>{topicName(t.id)}</T>
                  <T v="small" color={c.textMuted}>Noch unsicher</T>
                </View>
                <Ring value={acc} size={52} stroke={5} color={c.warn}><T v="tiny">{Math.round(acc * 100)}%</T></Ring>
              </Card>
            );
          })}
          <T v="small" color={c.primary} style={{ marginTop: 'auto' }} onPress={() => router.push('/statistik')}>Alle anzeigen ›</T>
        </Card>
      </View>

      {mentor && (
        <Card style={{ gap: space.sm, borderColor: c.success }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Icon name="mentor" color={c.success} />
            <T v="h3" style={{ flex: 1 }}>Dein Mentor-Plan für heute</T>
            <T v="tiny" color={c.success}>{remaining(state.effects.mentorUntil, now)}</T>
          </View>
          {[
            ...(analysis.weakestObjectives[0] ? [{ t: `Zuerst 10 Minuten „${bank.objectives.find((o) => o.id === analysis.weakestObjectives[0]!.id)?.title ?? ''}“: Dort liegst du bei ${Math.round((1 - analysis.weakestObjectives[0].errorRate) * 100)} %.`, go: () => router.push({ pathname: '/quiz', params: { mode: 'adaptive', objective: analysis.weakestObjectives[0]!.id } }) }] : []),
            ...readiness.recommendations.slice(0, 2).map((r) => ({ t: r.text, go: () => router.push('/readiness') })),
            { t: `Zum Abschluss ein Schnellquiz zum Festigen. Ziel heute: ${state.profile.dailyGoal} Fragen.`, go: () => router.push({ pathname: '/quiz', params: { mode: 'quick' } }) }
          ].map((step, i) => (
            <Card key={i} onPress={step.go} style={{ flexDirection: 'row', gap: space.sm, padding: space.md, backgroundColor: c.cardRaised }}>
              <T v="h3" color={c.success}>{i + 1}</T>
              <T v="small" style={{ flex: 1 }}>{step.t}</T>
            </Card>
          ))}
        </Card>
      )}

      {/* Prüfungssimulation */}
      <Card onPress={() => router.push('/exam')} accessibilityLabel="Prüfungssimulation starten" style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: c.successSoft, borderColor: c.success }}>
        <IconBubble name="doc" color="#c7f5d4" bg="#1d6a37" size={52} />
        <View style={{ flex: 1 }}>
          <T v="h2">Prüfungssimulation starten</T>
          <T v="small" color="#b8e6c6">Realistische Prüfung · 30 Fragen · 45 Min</T>
        </View>
        <View style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: '#9be3b1', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="arrow" color="#c7f5d4" />
        </View>
      </Card>

      {/* Tages-Challenges */}
      <Card onPress={() => router.push('/coins')} accessibilityLabel="Tages-Challenges" style={{ gap: space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <Icon name="target" color={c.warn} />
          <T v="h3" style={{ flex: 1 }}>Tages-Challenges</T>
          <T v="small" color={c.textMuted}>{challenges.daily.filter((d) => d.done).length}/{challenges.daily.length}</T>
        </View>
        {challenges.daily.map((d) => (
          <View key={d.id} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Icon name={d.done ? 'check' : 'star'} size={14} color={d.done ? c.success : c.textFaint} />
              <T v="small" style={{ flex: 1 }} color={d.done ? c.textMuted : c.text}>{d.title}</T>
              <T v="tiny" color={c.coin}>+{d.coins}</T>
            </View>
            <ProgressBar value={d.value / d.target} color={d.done ? c.success : c.warn} height={4} />
          </View>
        ))}
        <T v="small" color={c.primary}>Wochenziele und alle Coin-Quellen ›</T>
      </Card>

      {readiness.recommendations[0] && (
        <Card onPress={() => router.push('/readiness')} style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
          <IconBubble name="bulb" color={c.coin} bg={c.coinSoft} />
          <View style={{ flex: 1 }}>
            <T v="small" color={c.textMuted}>Nächster Schritt</T>
            <T>{readiness.recommendations[0].text}</T>
          </View>
        </Card>
      )}
    </Screen>
  );
}
