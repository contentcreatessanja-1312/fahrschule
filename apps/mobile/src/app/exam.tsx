import { bank } from '@fahrschule/content';
import {
  addTime, buildExam, checkTime, compareExam, createSession, currentEntry, EXAM_RULES, goTo, gradeExam, ITEM, recentExamQuestionIds, remainingSec,
  SESSION_PRESETS, seededRng, setAnswer, type Answer, type ExamGrade, type Question, type QuizSession, type RewardLine, type ShopItem
} from '@fahrschule/core';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Header } from '@/features/Header';
import { useGoBack } from '@/features/nav';
import { hasAnswer, QuestionView } from '@/features/QuestionView';
import { coinsOf, useStore, xpOf } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Button, Card, Coin, IconBubble, Pill, Screen, T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

const byId = new Map(bank.questions.map((q) => [q.id, q]));
const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

interface Result { grade: ExamGrade; questions: Question[]; answers: (Answer | null)[]; rewards: RewardLine[]; hint: ShopItem | null }

/** Hilfen, die vor dem Start gewählt werden können. Jede macht die Simulation zur Übungssimulation. */
const AIDS = [
  { id: ITEM.time30, label: 'Zeitbonus +30 s', seconds: 30 },
  { id: ITEM.time60, label: 'Zeitbonus +60 s', seconds: 60 },
  { id: ITEM.explain, label: 'Erklärungs-Modus', seconds: 0 }
] as const;

export default function ExamScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const store = useStore();
  const { c } = useTheme();
  const [session, setSession] = useState<QuizSession | null>(null);
  const [confirm, setConfirm] = useState<'submit' | 'leave' | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [review, setReview] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [aids, setAids] = useState<string[]>([]);
  const [used, setUsed] = useState<string[]>([]);
  const [explained, setExplained] = useState<number[]>([]);
  const [balanceAtStart, setBalanceAtStart] = useState(0);
  const inv = store.state.wallet.inventory;
  const assisted = used.length > 0;

  const start = () => {
    const rng = seededRng(Date.now() & 0xffffffff);
    const qs = buildExam(bank, rng, recentExamQuestionIds(store.state));
    let s = createSession(qs, SESSION_PRESETS.exam, rng, Date.now());
    const spent: string[] = [];
    for (const a of AIDS) {
      if (!aids.includes(a.id) || !store.spend(a.id)) continue;
      spent.push(a.id);
      if (a.seconds) s = addTime(s, a.seconds) ?? s;
    }
    setUsed(spent);
    setExplained([]);
    setBalanceAtStart(store.state.wallet.balance);
    setSession(s);
  };

  const submit = (s: QuizSession) => {
    const questions = s.entries.map((e) => byId.get(e.questionId) as Question);
    const answers = s.entries.map((e) => e.answer);
    const grade = gradeExam(questions.map((q, i) => ({ question: q, answer: answers[i] })));
    const durationSec = Math.round(((s.finishedAt ?? Date.now()) - s.startedAt) / 1000);
    const o = store.finishExam({ grade, questions, timesMs: s.entries.map((e) => e.timeMs), durationSec, endReason: s.endReason ?? 'completed', assisted });
    setResult({ grade, questions, answers, rewards: o.rewards, hint: store.affordableSince(balanceAtStart) });
  };

  // Uhr; bei Zeitablauf automatisch abgeben (wie in der echten Prüfung)
  useEffect(() => {
    if (!session || result) return;
    const t = setInterval(() => {
      setNow(Date.now());
      const s = checkTime(session, Date.now());
      if (s.endReason === 'time_up') { setSession(s); submit(s); }
    }, 1000);
    return () => clearInterval(t);
    // submit ist stabil genug: wird nur einmal bei Ablauf aufgerufen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, result]);

  /* ───────── Startseite ───────── */
  if (!session) {
    const last = store.state.exams.slice(-5);
    return (
      <Screen>
        <Header title="Prüfungssimulation" onClose={goBack} />
        <Card style={{ gap: space.md }}>
          <IconBubble name="doc" color="#c7f5d4" bg="#1d6a37" size={60} />
          <T v="h1">Wie in der echten Prüfung</T>
          {[
            `${EXAM_RULES.grundstoff + EXAM_RULES.zusatz_b} Fragen: ${EXAM_RULES.grundstoff} Grundstoff, ${EXAM_RULES.zusatz_b} Zusatzstoff Klasse B`,
            `${Math.round(SESSION_PRESETS.exam.timeLimitSec! / 60)} Minuten Zeit, Antworten jederzeit änderbar`,
            `Bestanden mit höchstens ${EXAM_RULES.maxErrorPoints} Fehlerpunkten`,
            'Zwei falsche 5-Punkte-Fragen bedeuten „nicht bestanden“',
            'Keine Joker, keine Auflösung bis zur Abgabe'
          ].map((x) => (
            <View key={x} style={{ flexDirection: 'row', gap: space.sm }}>
              <Icon name="check" size={18} color={c.success} />
              <T color={c.textMuted} style={{ flex: 1 }}>{x}</T>
            </View>
          ))}
          <Button label={aids.length ? 'Übungssimulation starten' : 'Simulation starten'} kind="success" icon="arrow" onPress={start} />
        </Card>
        <Card style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Icon name="bolt" color={c.coin} />
            <T v="h3" style={{ flex: 1 }}>Hilfen (optional)</T>
          </View>
          {AIDS.map((a) => {
            const n = inv[a.id] ?? 0;
            const on = aids.includes(a.id);
            return (
              <Pressable key={a.id} onPress={() => (n ? setAids(on ? aids.filter((x) => x !== a.id) : [...aids, a.id]) : router.push({ pathname: '/shop', params: { tab: 'powerup' } }))}
                accessibilityRole="checkbox" accessibilityState={{ checked: on, disabled: !n }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: 12, borderWidth: 1.5, borderColor: on ? c.coin : c.cardBorder, backgroundColor: on ? c.coinSoft : 'transparent' }}>
                <Icon name={on ? 'check' : a.seconds ? 'clock' : 'doc'} size={20} color={on ? c.coin : c.textMuted} />
                <T style={{ flex: 1 }}>{a.label}</T>
                <T v="small" color={n ? c.coin : c.textFaint}>{n ? `×${n}` : 'Im Shop'}</T>
              </Pressable>
            );
          })}
          <T v="small" color={aids.length ? c.warn : c.textFaint}>Mit Hilfen wird es eine Übungssimulation: Sie bringt Coins, zählt aber nicht für den Bereitschafts-Check und nicht als bestanden.</T>
        </Card>
        {last.length > 0 && (
          <Card style={{ gap: space.sm }}>
            <T v="h3">Deine letzten Versuche</T>
            <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'flex-end', height: 90 }}>
              {last.map((e, i) => (
                <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                  <T v="tiny" color={c.textMuted}>{e.errorPoints}</T>
                  <View style={{ width: '70%', height: Math.max(6, (e.errorPoints / 30) * 60), borderRadius: 6, backgroundColor: e.passed ? c.success : c.danger, opacity: e.assisted ? 0.4 : 1 }} />
                </View>
              ))}
            </View>
            <T v="small" color={c.textFaint}>Fehlerpunkte je Simulation (grün = bestanden, blass = mit Hilfen)</T>
          </Card>
        )}
      </Screen>
    );
  }

  /* ───────── Ergebnis ───────── */
  if (result) {
    const { grade } = result;
    const cmp = compareExam(store.state.exams);
    const wrong = result.questions.map((q, i) => ({ q, a: result.answers[i] ?? null, ok: grade.items[i]?.correct })).filter((x) => !x.ok);
    return (
      <Screen>
        <Header title="Auswertung" onClose={() => router.replace('/')} />
        <Card style={{ alignItems: 'center', gap: space.sm, borderColor: grade.passed ? c.success : c.danger, backgroundColor: grade.passed ? c.successSoft : c.dangerSoft }}>
          <IconBubble name={grade.passed ? 'trophy' : 'target'} color="#fff" bg={grade.passed ? c.success : c.danger} size={70} />
          <T v="h1">{grade.passed ? 'Bestanden!' : 'Nicht bestanden'}</T>
          <T color={c.textMuted} style={{ textAlign: 'center' }}>
            {grade.errorPoints} Fehlerpunkte · {grade.correctCount} von {grade.total} richtig
            {grade.failReason === 'two_five_point_errors' ? ' · zwei falsche 5-Punkte-Fragen' : ''}
          </T>
          {session.endReason === 'time_up' && <Pill label="Zeit abgelaufen" color="#fff" bg={c.warn} />}
          {assisted && <Pill label="Übungssimulation mit Hilfen" color="#2a1d00" bg={c.coin} />}
        </Card>
        {assisted && <T v="small" color={c.textMuted}>Diese Simulation zählt nicht für den Bereitschafts-Check. Probier die nächste ohne Hilfen!</T>}
        {result.hint && (
          <Card onPress={() => router.push({ pathname: '/shop', params: { tab: result.hint!.category } })} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, borderColor: c.coin, backgroundColor: c.coinSoft }}>
            <Coin size={36} />
            <View style={{ flex: 1 }}>
              <T v="h3">Du hast genug Coins für …</T>
              <T color={c.coin}>{result.hint.name}</T>
            </View>
            <Icon name="arrow" color={c.coin} />
          </Card>
        )}

        {cmp && (
          <Card style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            <Stat label="Versuch" value={`#${cmp.attempt}`} />
            <Stat label="ggü. letztem" value={cmp.vsPrevious === null ? '–' : `${cmp.vsPrevious > 0 ? '+' : ''}${cmp.vsPrevious}`} color={cmp.vsPrevious === null ? undefined : cmp.vsPrevious <= 0 ? c.success : c.danger} />
            <Stat label="Bestehensquote" value={`${Math.round(cmp.passRate * 100)}%`} />
          </Card>
        )}
        {cmp?.personalBest && <Pill label="Neue Bestleistung!" color="#fff" bg={c.primary} />}

        <Card style={{ flexDirection: 'row', justifyContent: 'center', gap: space.xl }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Coin size={24} /><T v="h2">+{coinsOf(result.rewards)}</T></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Icon name="star" color={c.warn} /><T v="h2">+{xpOf(result.rewards)} XP</T></View>
        </Card>

        {wrong.length > 0 && <T v="h3" style={{ marginTop: space.sm }}>Deine Fehler ({wrong.length})</T>}
        {wrong.map(({ q, a }) => (
          <Card key={q.id} onPress={() => setReview(review === q.id ? null : q.id)} style={{ gap: space.md }}>
            {review === q.id ? (
              <QuestionView question={q} optionOrder={q.format === 'choice' ? q.options.map((o) => o.id) : []} answer={a} onChange={() => {}} reveal correct={false} />
            ) : (
              <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
                <Pill label={`${q.points} P.`} color="#fff" bg={q.points === 5 ? c.danger : c.cardRaised} />
                <T style={{ flex: 1 }} numberOfLines={2}>{q.stem}</T>
                <Icon name="arrow" size={18} color={c.textMuted} />
              </View>
            )}
          </Card>
        ))}
        <Button label="Fehler gezielt üben" icon="target" onPress={() => router.replace({ pathname: '/quiz', params: { mode: 'errors' } })} />
        <Button label="Bereitschaft ansehen" kind="outline" onPress={() => router.replace('/readiness')} />
      </Screen>
    );
  }

  /* ───────── Prüfung läuft ───────── */
  const entry = currentEntry(session);
  const q = byId.get(entry.questionId) as Question;
  const left = remainingSec(session, now) ?? 0;
  const open = session.entries.filter((e) => !hasAnswer(byId.get(e.questionId) as Question, e.answer)).length;

  return (
    <Screen>
      <Header
        title={assisted ? 'Übungssimulation' : 'Prüfung'}
        onClose={() => setConfirm('leave')}
        right={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Icon name="clock" size={18} color={left < 300 ? c.danger : c.textMuted} /><T v="h3" color={left < 300 ? c.danger : c.text}>{fmt(left)}</T></View>}
      />

      {confirm && (
        <Card style={{ gap: space.md, borderColor: c.warn }}>
          <T v="h3">{confirm === 'leave' ? 'Simulation abbrechen?' : open ? `Noch ${open} Fragen offen – trotzdem abgeben?` : 'Jetzt abgeben?'}</T>
          <T v="small" color={c.textMuted}>{confirm === 'leave' ? 'Der Versuch wird nicht gewertet.' : 'Unbeantwortete Fragen zählen als falsch.'}</T>
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <Button style={{ flex: 1 }} kind="outline" label="Weitermachen" onPress={() => setConfirm(null)} />
            <Button style={{ flex: 1 }} kind={confirm === 'leave' ? 'primary' : 'success'} label={confirm === 'leave' ? 'Abbrechen' : 'Abgeben'}
              onPress={() => { if (confirm === 'leave') goBack(); else { const s = { ...session, finishedAt: Date.now(), endReason: 'completed' as const }; setSession(s); submit(s); } setConfirm(null); }} />
          </View>
        </Card>
      )}

      {/* Fragenübersicht */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }} accessibilityLabel="Fragenübersicht">
        {session.entries.map((e, i) => {
          const done = hasAnswer(byId.get(e.questionId) as Question, e.answer);
          const cur = i === session.index;
          return (
            <Pressable key={i} onPress={() => setSession(goTo(session, i, Date.now()))} accessibilityLabel={`Frage ${i + 1}${done ? ', beantwortet' : ''}`}
              style={{ width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? c.primarySoft : c.card, borderWidth: 2, borderColor: cur ? c.primary : c.cardBorder }}>
              <T v="tiny" color={done ? c.text : c.textFaint}>{i + 1}</T>
            </Pressable>
          );
        })}
      </View>

      {used.includes(ITEM.explain) && !explained.includes(session.index) && (
        <Button label="Erklärung ansehen" kind="ghost" icon="bulb" onPress={() => setExplained([...explained, session.index])} />
      )}
      <QuestionView question={q} optionOrder={entry.optionOrder} answer={entry.answer} onChange={(a) => setSession(setAnswer(session, session.index, a, Date.now()))} reveal={explained.includes(session.index)} correct={null} />

      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <Button style={{ flex: 1 }} kind="outline" label="Zurück" disabled={session.index === 0} onPress={() => setSession(goTo(session, session.index - 1, Date.now()))} />
        {session.index + 1 < session.entries.length
          ? <Button style={{ flex: 1 }} label="Weiter" icon="arrow" onPress={() => setSession(goTo(session, session.index + 1, Date.now()))} />
          : <Button style={{ flex: 1 }} kind="success" label="Abgeben" onPress={() => setConfirm('submit')} />}
      </View>
      {session.index + 1 < session.entries.length && <Button kind="ghost" label="Prüfung abgeben" onPress={() => setConfirm('submit')} />}
    </Screen>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <T v="h2" color={color}>{value}</T>
      <T v="small" color={c.textMuted}>{label}</T>
    </View>
  );
}

