import { bank } from '@fahrschule/content';
import {
  applyFiftyFifty, checkTime, createSession, currentEntry, deriveSettings, end, next, owns, remainingSec, revive,
  seededRng, selectQuestions, submitAnswer, summarize, type Answer, type Question, type QuizSession, type RewardLine
} from '@fahrschule/core';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { EXTRA_LIFE, JOKER, MODES, type AppMode } from '@/features/modes';
import { Header } from '@/features/Header';
import { useGoBack } from '@/features/nav';
import { hasAnswer, QuestionView } from '@/features/QuestionView';
import { coinsOf, today, useStore, xpOf } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Button, Card, Coin, IconBubble, ProgressBar, Screen, T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

const byId = new Map(bank.questions.map((q) => [q.id, q]));

function pickQuestions(mode: AppMode, size: number, progress: ReturnType<typeof useStore>['state']['progress'], topic?: string, objective?: string): Question[] {
  const rng = seededRng(Date.now() & 0xffffffff);
  const day = today();
  if (mode === 'signs') {
    const signs = bank.questions.filter((q) => q.media?.kind === 'sign');
    return selectQuestions({ ...bank, questions: signs }, progress, { mode: 'free', size: signs.length, day, rng });
  }
  if (mode === 'survival') {
    // Großer adaptiver Pool, aufsteigend nach Schwierigkeit und Punkten: wird immer schwerer.
    return selectQuestions(bank, progress, { mode: 'adaptive', size: 40, day, rng })
      .sort((a, b) => a.difficulty - b.difficulty || a.points - b.points);
  }
  return selectQuestions(bank, progress, { mode, size, day, rng, topic, objective });
}

export default function QuizScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const params = useLocalSearchParams<{ mode?: string; topic?: string; objective?: string }>();
  const mode = (params.mode && params.mode in MODES ? params.mode : 'adaptive') as AppMode;
  const info = MODES[mode];
  const store = useStore();
  const { c } = useTheme();
  const rng = useRef(seededRng((Date.now() ^ 0x5bd1e995) >>> 0)).current;
  const locked = !!info.unlock && !owns(store.state.wallet, info.unlock);

  const size = mode === 'quick' ? 5 : deriveSettings(store.state.profile).sessionSize;
  const [session, setSession] = useState<QuizSession | null>(() => {
    if (locked) return null;
    const qs = pickQuestions(mode, size, store.state.progress, params.topic, params.objective);
    return qs.length ? createSession(qs, info.config, rng, Date.now()) : null;
  });
  const [draft, setDraft] = useState<Answer | null>(null);
  const [rewards, setRewards] = useState<RewardLine[]>([]);
  const [lastLines, setLastLines] = useState<RewardLine[]>([]);
  const [finished, setFinished] = useState(false);
  const [, tick] = useState(0);

  // Zeitlimit (Schilder-Blitz)
  useEffect(() => {
    if (!session?.config.timeLimitSec || session.finishedAt !== null) return;
    const t = setInterval(() => {
      tick((x) => x + 1);
      setSession((s) => (s ? checkTime(s, Date.now()) : s));
    }, 500);
    return () => clearInterval(t);
  }, [session?.config.timeLimitSec, session?.finishedAt]);

  const title = mode === 'topic' && params.topic ? bank.topics.find((t) => t.id === params.topic)?.name ?? info.title
    : params.objective ? bank.objectives.find((o) => o.id === params.objective)?.title ?? info.title : info.title;

  // Rundenabschluss: einmalig Belohnung für die Runde buchen
  useEffect(() => {
    if (!session || session.finishedAt === null || finished) return;
    setFinished(true);
    const o = store.finishSession(summarize(session));
    setRewards((r) => [...r, ...o.rewards]);
  }, [session, finished, store]);

  if (locked) {
    return (
      <Screen>
        <Header title={info.title} onClose={goBack} />
        <Card style={{ alignItems: 'center', gap: space.md }}>
          <IconBubble name="lock" color={c.coin} bg={c.coinSoft} size={64} />
          <T v="h2">Modus noch gesperrt</T>
          <T color={c.textMuted} style={{ textAlign: 'center' }}>{info.description} Du kannst ihn im Shop mit Coins freischalten.</T>
          <Button label="Zum Shop" icon="arrow" onPress={() => router.replace('/shop')} />
        </Card>
      </Screen>
    );
  }

  if (!session) {
    return (
      <Screen>
        <Header title={title} onClose={goBack} />
        <Card style={{ alignItems: 'center', gap: space.md }}>
          <IconBubble name="check" color={c.success} bg={c.successSoft} size={64} />
          <T v="h2">Hier gibt es gerade nichts zu tun</T>
          <T color={c.textMuted} style={{ textAlign: 'center' }}>{mode === 'errors' ? 'Du hast keine offenen Fehlerfragen. Stark!' : 'Für diese Auswahl gibt es keine Fragen mehr.'}</T>
          <Button label="Tagesquiz starten" onPress={() => router.replace({ pathname: '/quiz', params: { mode: 'adaptive' } })} />
        </Card>
      </Screen>
    );
  }

  const entry = currentEntry(session);
  const q = byId.get(entry.questionId) as Question;
  const revealed = entry.correct !== null;
  const answered = session.entries.filter((e) => e.correct !== null).length;
  const left = remainingSec(session, Date.now());

  const check = () => {
    if (!draft || !hasAnswer(q, draft)) return;
    const r = submitAnswer(session, q, draft, Date.now(), rng);
    const o = store.answer(q, r.correct, Date.now() - session.shownAt);
    setLastLines(o.rewards);
    setRewards((x) => [...x, ...o.rewards]);
    setSession(r.session);
  };
  const advance = () => { setDraft(null); setLastLines([]); setSession(next(session, Date.now())); };
  const applyJoker = () => {
    const s = applyFiftyFifty(session, q, rng);
    if (s && store.spend(JOKER)) setSession(s);
  };

  if (session.finishedAt !== null) {
    const sum = summarize(session);
    const coins = coinsOf(rewards);
    const xp = xpOf(rewards);
    const canRevive = session.endReason === 'out_of_lives' && owns(store.state.wallet, EXTRA_LIFE);
    return (
      <Screen>
        <Header title={title} onClose={goBack} />
        <Card style={{ alignItems: 'center', gap: space.md }}>
          <IconBubble name={sum.correct === sum.answered && sum.answered > 0 ? 'trophy' : 'star'} color={c.coin} bg={c.coinSoft} size={72} />
          <T v="h1">{session.endReason === 'out_of_lives' ? 'Keine Leben mehr' : session.endReason === 'time_up' ? 'Zeit um!' : 'Runde geschafft!'}</T>
          <T color={c.textMuted}>{sum.correct} von {sum.answered} richtig</T>
          <View style={{ flexDirection: 'row', gap: space.xl, marginTop: space.sm }}>
            <View style={{ alignItems: 'center', gap: 4 }}><Coin size={36} /><T v="h2">+{coins}</T><T v="small" color={c.textMuted}>Coins</T></View>
            <View style={{ alignItems: 'center', gap: 4 }}><Icon name="star" size={36} color={c.warn} /><T v="h2">+{xp}</T><T v="small" color={c.textMuted}>XP</T></View>
          </View>
          {sum.answered < 5 && <T v="small" color={c.textFaint} style={{ textAlign: 'center' }}>Ab 5 Antworten gibt es zusätzlich den Rundenbonus.</T>}
        </Card>
        {canRevive && (
          <Button label={`Extra-Leben einsetzen (${store.state.wallet.inventory[EXTRA_LIFE]})`} icon="heart" kind="outline"
            onPress={() => { const s = revive(session, Date.now()); if (s && store.spend(EXTRA_LIFE)) { setFinished(false); setDraft(null); setSession(s); } }} />
        )}
        {sum.wrongQuestionIds.length > 0 && <Button label="Fehler gleich wiederholen" icon="target" onPress={() => router.replace({ pathname: '/quiz', params: { mode: 'errors' } })} />}
        <Button label="Neue Runde" kind="outline" onPress={() => router.replace({ pathname: '/quiz', params: { mode, ...(params.topic ? { topic: params.topic } : {}), ...(params.objective ? { objective: params.objective } : {}) } })} />
        <Button label="Zum Start" kind="ghost" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  const jokers = store.state.wallet.inventory[JOKER] ?? 0;
  const lastCoins = coinsOf(lastLines);
  const lastXp = xpOf(lastLines);

  return (
    <Screen>
      <Header
        title={title}
        onClose={() => setSession(end(session, Date.now(), 'aborted'))}
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            {session.livesLeft !== null && Array.from({ length: session.livesLeft }, (_, i) => <Icon key={i} name="heart" size={20} color={c.danger} />)}
            {left !== null && <T v="h3" color={left <= 10 ? c.danger : c.text}>{left}s</T>}
            <Coin size={20} /><T v="h3">{coinsOf(rewards)}</T>
          </View>
        }
      />
      <View style={{ gap: 6 }}>
        <ProgressBar value={answered / session.entries.length} />
        <T v="small" color={c.textFaint}>Frage {session.index + 1} von {session.entries.length}{entry.isRepeat ? ' · Wiederholung' : ''}</T>
      </View>

      <QuestionView question={q} optionOrder={entry.optionOrder} hidden={entry.hidden} answer={revealed ? entry.answer : draft} onChange={setDraft} reveal={revealed} correct={entry.correct} />

      {revealed && (lastCoins > 0 || lastXp > 0) && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, alignSelf: 'center' }}>
          {lastCoins > 0 && <><Coin size={20} /><T v="h3" color={c.coin}>+{lastCoins}</T></>}
          <T v="h3" color={c.warn}>+{lastXp} XP</T>
        </View>
      )}

      {!revealed ? (
        <View style={{ gap: space.sm }}>
          <Button label="Antwort prüfen" onPress={check} disabled={!hasAnswer(q, draft)} />
          {session.config.allowJokers && q.format === 'choice' && entry.hidden.length === 0 && q.options.filter((o) => !o.correct).length >= 2 && (
            <Button label={jokers ? `50:50-Joker (${jokers})` : '50:50-Joker im Shop holen'} kind="ghost" icon="bulb" onPress={jokers ? applyJoker : () => router.push('/shop')} />
          )}
        </View>
      ) : (
        <Button label={session.index + 1 >= session.entries.length ? 'Runde beenden' : 'Weiter'} icon="arrow" kind={entry.correct ? 'success' : 'primary'} onPress={advance} />
      )}
    </Screen>
  );
}
