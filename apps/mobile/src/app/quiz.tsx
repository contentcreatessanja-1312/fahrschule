import { bank } from '@fahrschule/content';
import {
  addTime, analyze, applyFiftyFifty, applyTip, checkTime, createSession, currentEntry, deriveSettings, effectActive, end, ITEM, next, owns,
  remainingSec, revive, secondChance, seededRng, selectQuestions, skipQuestion, submitAnswer, summarize,
  type Answer, type ProgressMap, type Question, type QuizSession, type RewardLine, type ShopItem
} from '@fahrschule/core';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { CoinBurst } from '@/features/CoinBurst';
import { EXTRA_LIFE, JOKER, MODES, type AppMode } from '@/features/modes';
import { Header } from '@/features/Header';
import { useGoBack } from '@/features/nav';
import { hasAnswer, QuestionView } from '@/features/QuestionView';
import { RewardedAdButton } from '@/features/RewardedAdButton';
import { coinsOf, today, useStore, xpOf } from '@/state/store';
import { Icon, type IconName } from '@/ui/Icon';
import { Button, Card, Coin, IconBubble, ProgressBar, Screen, T } from '@/ui/components';
import { radius, space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

const byId = new Map(bank.questions.map((q) => [q.id, q]));
const objectiveTitle = (id: string) => bank.objectives.find((o) => o.id === id)?.title ?? id;

function pickQuestions(mode: AppMode, size: number, progress: ProgressMap, topic?: string, objective?: string): Question[] {
  const rng = seededRng(Date.now() & 0xffffffff);
  const day = today();
  if (mode === 'signs') {
    const signs = bank.questions.filter((q) => q.media?.kind === 'sign');
    return selectQuestions({ ...bank, questions: signs }, progress, { mode: 'free', size: signs.length, day, rng });
  }
  if (mode === 'race') return selectQuestions(bank, progress, { mode: 'free', size: 60, day, rng });
  if (mode === 'survival') {
    // Großer adaptiver Pool, aufsteigend nach Schwierigkeit und Punkten: wird immer schwerer.
    return selectQuestions(bank, progress, { mode: 'adaptive', size: 40, day, rng })
      .sort((a, b) => a.difficulty - b.difficulty || a.points - b.points);
  }
  if (mode === 'focus') {
    // Die drei schwächsten Lernziele; ohne Daten wie das Tagesquiz
    const weak = new Set(analyze(bank, progress).weakestObjectives.slice(0, 3).map((o) => o.id));
    const pool = bank.questions.filter((q) => q.objectives.some((o) => weak.has(o)));
    return selectQuestions(pool.length >= 5 ? { ...bank, questions: pool } : bank, progress, { mode: 'adaptive', size: 15, day, rng });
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
  const { c, coinFx } = useTheme();
  const rng = useRef(seededRng((Date.now() ^ 0x5bd1e995) >>> 0)).current;
  const inv = store.state.wallet.inventory;
  const locked = (!!info.unlock && !owns(store.state.wallet, info.unlock));
  // Fokus-Session: Der Verbrauch passiert beim Start; vorhandener Vorrat entscheidet, ob man starten kann.
  const consumed = useRef(false);
  const [needsItem] = useState(() => !!info.consumes && !(inv[info.consumes] ?? 0));
  const balanceAtStart = useRef(store.state.wallet.balance).current;
  const multiplier = mode === 'focus' ? 2 : 1;

  const size = mode === 'quick' ? 5 : deriveSettings(store.state.profile).sessionSize;
  const [session, setSession] = useState<QuizSession | null>(() => {
    if (locked || needsItem) return null;
    const qs = pickQuestions(mode, size, store.state.progress, params.topic, params.objective);
    return qs.length ? createSession(qs, info.config, rng, Date.now()) : null;
  });
  const [draft, setDraft] = useState<Answer | null>(null);
  const [rewards, setRewards] = useState<RewardLine[]>([]);
  const [lastLines, setLastLines] = useState<RewardLine[]>([]);
  const [finished, setFinished] = useState(false);
  const [record, setRecord] = useState<{ score: number; best: boolean } | null>(null);
  const [hint, setHint] = useState<ShopItem | null>(null);
  const [burst, setBurst] = useState(0);
  const [acceptEnd, setAcceptEnd] = useState(false);
  // Letztes Leben verloren, aber eine Zweite Chance im Vorrat: erst anbieten, dann auswerten.
  const cur = session ? currentEntry(session) : null;
  const holdForSecondChance = !!session && !acceptEnd && session.endReason === 'out_of_lives' && cur?.correct === false && !cur.secondChanceUsed && (inv[ITEM.secondChance] ?? 0) > 0;
  const [, tick] = useState(0);

  useEffect(() => {
    if (info.consumes && session && !consumed.current) { consumed.current = true; store.spend(info.consumes); }
  }, [info.consumes, session, store]);

  // Zeitlimit (Schilder-Blitz, Zeitrennen)
  useEffect(() => {
    if (!session?.config.timeLimitSec || session.finishedAt !== null) return;
    const t = setInterval(() => {
      tick((x) => x + 1);
      setSession((s) => (s ? checkTime(s, Date.now()) : s));
    }, 500);
    return () => clearInterval(t);
  }, [session?.config.timeLimitSec, session?.finishedAt]);

  const title = mode === 'topic' && params.topic ? bank.topics.find((t) => t.id === params.topic)?.name ?? info.title
    : params.objective ? objectiveTitle(params.objective) : info.title;

  // Rundenabschluss: einmalig Belohnung, Rekord und „genug Coins für …“
  useEffect(() => {
    if (!session || session.finishedAt === null || finished || holdForSecondChance) return;
    setFinished(true);
    const sum = summarize(session);
    const o = store.finishSession(sum, { multiplier });
    const extra = [...o.rewards];
    if (info.record && sum.answered > 0) {
      const m = store.playedMinigame(info.record, sum.correct);
      extra.push(...m.rewards);
      setRecord({ score: sum.correct, best: m.newBest });
    }
    setRewards((r) => [...r, ...extra]);
    setHint(store.affordableSince(balanceAtStart));
  }, [session, finished, store, multiplier, info.record, balanceAtStart, holdForSecondChance]);

  if (locked || needsItem) {
    return (
      <Screen>
        <Header title={info.title} onClose={goBack} />
        <Card style={{ alignItems: 'center', gap: space.md }}>
          <IconBubble name="lock" color={c.coin} bg={c.coinSoft} size={64} />
          <T v="h2">{needsItem ? 'Keine Fokus-Session im Vorrat' : 'Modus noch gesperrt'}</T>
          <T color={c.textMuted} style={{ textAlign: 'center' }}>{info.description} Du bekommst {needsItem ? 'sie' : 'ihn'} im Shop für Coins.</T>
          <Button label="Zum Shop" icon="arrow" onPress={() => router.replace({ pathname: '/shop', params: { tab: needsItem ? 'powerup' : 'minigame' } })} />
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
  const mentor = effectActive(store.state, 'mentor', Date.now());

  const check = () => {
    if (!draft || !hasAnswer(q, draft)) return;
    const r = submitAnswer(session, q, draft, Date.now(), rng);
    const o = store.answer(q, r.correct, Date.now() - session.shownAt, { multiplier });
    setLastLines(o.rewards);
    setRewards((x) => [...x, ...o.rewards]);
    if (r.correct && coinsOf(o.rewards) > 0) setBurst((b) => b + 1);
    setSession(r.session);
  };
  const advance = () => { setDraft(null); setLastLines([]); setSession(next(session, Date.now())); };
  /** Setzt ein Power-Up ein: erst die Sitzung ändern, dann den Vorrat verbrauchen. */
  const use = (itemId: string, change: QuizSession | null) => {
    if (change && store.spend(itemId)) { setSession(change); return true; }
    return false;
  };

  /* ───────── Rundenende ───────── */
  if (session.finishedAt !== null && !holdForSecondChance) {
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
          {record && <T v="h3" color={record.best ? c.success : c.textMuted}>{record.best ? `Neuer Rekord: ${record.score}!` : `Rekord: ${store.state.minigames.best[info.record!] ?? record.score}`}</T>}
          <View style={{ flexDirection: 'row', gap: space.xl, marginTop: space.sm }}>
            <View style={{ alignItems: 'center', gap: 4 }}><Coin size={36} /><T v="h2">+{coins}</T><T v="small" color={c.textMuted}>Coins</T></View>
            <View style={{ alignItems: 'center', gap: 4 }}><Icon name="star" size={36} color={c.warn} /><T v="h2">+{xp}</T><T v="small" color={c.textMuted}>XP</T></View>
          </View>
          {multiplier > 1 && <T v="small" color={c.coin}>Fokus-Session: doppelte Coins</T>}
          {sum.answered < 5 && <T v="small" color={c.textFaint} style={{ textAlign: 'center' }}>Ab 5 Antworten gibt es zusätzlich den Rundenbonus.</T>}
        </Card>
        {hint && (
          <Card onPress={() => router.push({ pathname: '/shop', params: { tab: hint.category } })} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, borderColor: c.coin, backgroundColor: c.coinSoft }} accessibilityLabel={`Du hast genug Coins für ${hint.name}`}>
            <Coin size={36} />
            <View style={{ flex: 1 }}>
              <T v="h3">Du hast genug Coins für …</T>
              <T color={c.coin}>{hint.name}</T>
            </View>
            <Icon name="arrow" color={c.coin} />
          </Card>
        )}
        <RewardedAdButton compact />
        {canRevive && (
          <Button label={`Extra-Leben einsetzen (${inv[EXTRA_LIFE]})`} icon="heart" kind="outline"
            onPress={() => { const s = revive(session, Date.now()); if (s && store.spend(EXTRA_LIFE)) { setFinished(false); setDraft(null); setSession(s); } }} />
        )}
        {sum.wrongQuestionIds.length > 0 && <Button label="Fehler gleich wiederholen" icon="target" onPress={() => router.replace({ pathname: '/quiz', params: { mode: 'errors' } })} />}
        {!info.consumes && <Button label="Neue Runde" kind="outline" onPress={() => router.replace({ pathname: '/quiz', params: { mode, ...(params.topic ? { topic: params.topic } : {}), ...(params.objective ? { objective: params.objective } : {}) } })} />}
        <Button label="Zum Start" kind="ghost" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  const lastCoins = coinsOf(lastLines);
  const lastXp = xpOf(lastLines);
  const boosted = lastLines.some((l) => l.boosted);
  const wrongNow = revealed && entry.correct === false;
  const canSecond = wrongNow && !entry.secondChanceUsed && session.config.allowJokers && (inv[ITEM.secondChance] ?? 0) > 0;
  const objective = q.objectives[0];
  const objStats = mentor && wrongNow && objective ? analyze(bank, store.state.progress).objectives[objective] : null;

  // Power-Ups vor dem Antworten
  const choiceWrong = q.format === 'choice' ? q.options.filter((o) => !o.correct && !entry.hidden.includes(o.id)).length : 0;
  const powerUps: { id: string; label: string; icon: IconName; show: boolean; run: () => unknown }[] = [
    { id: ITEM.tip, label: 'Tipp', icon: 'bulb' as IconName, show: session.config.allowJokers && !entry.tipUsed && (q.format !== 'choice' || choiceWrong >= 2), run: () => use(ITEM.tip, applyTip(session, q, rng)) },
    { id: JOKER, label: '50:50', icon: 'target' as IconName, show: session.config.allowJokers && q.format === 'choice' && entry.hidden.length === 0 && choiceWrong >= 2, run: () => use(JOKER, applyFiftyFifty(session, q, rng)) },
    { id: ITEM.skip, label: 'Überspringen', icon: 'skip' as IconName, show: session.config.allowJokers && session.index + 1 < session.entries.length, run: () => { if (use(ITEM.skip, skipQuestion(session, Date.now()))) setDraft(null); } },
    { id: ITEM.time30, label: '+30 s', icon: 'clock' as IconName, show: !!info.timeBonus && left !== null, run: () => use(ITEM.time30, addTime(session, 30)) },
    { id: ITEM.time60, label: '+60 s', icon: 'clock' as IconName, show: !!info.timeBonus && left !== null, run: () => use(ITEM.time60, addTime(session, 60)) }
  ].filter((p) => p.show);
  const ownedPowerUps = powerUps.filter((p) => (inv[p.id] ?? 0) > 0);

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
        <T v="small" color={c.textFaint}>Frage {session.index + 1} von {session.entries.length}{entry.isRepeat ? ' · Wiederholung' : ''}{multiplier > 1 ? ' · Fokus ×2 Coins' : ''}</T>
      </View>

      {entry.tipUsed && !revealed && objective && (
        <View style={{ flexDirection: 'row', gap: space.sm, padding: space.md, borderRadius: radius.md, backgroundColor: c.primarySoft }}>
          <Icon name="bulb" size={20} color={c.coin} />
          <T v="small" style={{ flex: 1 }}>Tipp: Die Frage gehört zum Lernziel „{objectiveTitle(objective)}“.{q.format === 'choice' ? ' Eine falsche Antwort ist ausgeblendet.' : ''}</T>
        </View>
      )}

      <QuestionView question={q} optionOrder={entry.optionOrder} hidden={entry.hidden} answer={revealed ? entry.answer : draft} onChange={setDraft} reveal={revealed} correct={entry.correct} />

      {revealed && (lastCoins > 0 || lastXp > 0) && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, alignSelf: 'center' }}>
          {lastCoins > 0 && <><Coin size={20} /><T v="h3" color={c.coin}>+{lastCoins}</T></>}
          <T v="h3" color={c.warn}>+{lastXp} XP</T>
          {boosted && <T v="tiny" color={c.success}>BOOST</T>}
        </View>
      )}

      {objStats && objective && (
        <Card style={{ gap: space.sm, borderColor: c.success }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Icon name="mentor" color={c.success} />
            <T v="h3">Mentor</T>
          </View>
          <T v="small" color={c.textMuted}>
            Diese Frage gehört zu „{objectiveTitle(objective)}“. Dort liegst du bei {Math.round((1 - objStats.errorRate) * 100)} % richtig, {objStats.mastered} von {objStats.total} Fragen sitzen schon.
            {objStats.errorRate >= 0.4 ? ' Das ist gerade eine deiner Baustellen: Übe dieses Lernziel direkt nach der Runde.' : ' Lies die Erklärung oben in Ruhe, die Frage kommt bald wieder.'}
          </T>
          <Button label="Lernziel danach üben" kind="outline" onPress={() => router.push({ pathname: '/quiz', params: { mode: 'topic', objective } })} />
        </Card>
      )}

      {!revealed ? (
        <View style={{ gap: space.sm }}>
          <Button label="Antwort prüfen" onPress={check} disabled={!hasAnswer(q, draft)} />
          {powerUps.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' }} accessibilityLabel="Power-Ups">
              {ownedPowerUps.map((p) => (
                <Pressable key={p.id} onPress={p.run} accessibilityRole="button" accessibilityLabel={`${p.label} einsetzen, ${inv[p.id]} übrig`}
                  style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 40, borderRadius: radius.pill, backgroundColor: c.card, borderWidth: 1, borderColor: c.coin, opacity: pressed ? 0.8 : 1 })}>
                  <Icon name={p.icon} size={16} color={c.coin} />
                  <T v="small">{p.label}</T>
                  <T v="tiny" color={c.coin}>×{inv[p.id]}</T>
                </Pressable>
              ))}
              {ownedPowerUps.length === 0 && (
                <Pressable onPress={() => router.push({ pathname: '/shop', params: { tab: 'powerup' } })} accessibilityRole="button"
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 40, borderRadius: radius.pill, borderWidth: 1, borderColor: c.cardBorder }}>
                  <Icon name="bolt" size={16} color={c.textMuted} />
                  <T v="small" color={c.textMuted}>Power-Ups im Shop</T>
                </Pressable>
              )}
            </View>
          )}
        </View>
      ) : (
        <View style={{ gap: space.sm }}>
          {canSecond && (
            <Button label={`Zweite Chance einsetzen (${inv[ITEM.secondChance]})`} icon="retry" kind="outline"
              onPress={() => { if (use(ITEM.secondChance, secondChance(session, Date.now()))) { setDraft(null); setLastLines([]); setAcceptEnd(false); } }} />
          )}
          {session.finishedAt === null
            ? <Button label={session.index + 1 >= session.entries.length ? 'Runde beenden' : 'Weiter'} icon="arrow" kind={entry.correct ? 'success' : 'primary'} onPress={advance} />
            : <Button label="Zur Auswertung" icon="arrow" onPress={() => setAcceptEnd(true)} />}
        </View>
      )}
      <CoinBurst fx={coinFx} trigger={burst} />
    </Screen>
  );
}
