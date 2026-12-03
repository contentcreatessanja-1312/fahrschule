import { seededRng, shuffle, type BoxPrize } from '@fahrschule/core';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { Header } from '@/features/Header';
import { useGoBack } from '@/features/nav';
import { coinsOf, today, useStore } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Button, Card, Coin, IconBubble, Screen, SignImage, T } from '@/ui/components';
import { radius, space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

type GameId = 'box' | 'reaction' | 'memory' | 'brake';
const ITEM_OF: Record<Exclude<GameId, 'box'>, string> = { reaction: 'game_reaktion', memory: 'game_schilder_memory', brake: 'game_bremsweg_schaetzen' };

export default function Minigame() {
  const goBack = useGoBack();
  const router = useRouter();
  const { state } = useStore();
  const params = useLocalSearchParams<{ game?: string }>();
  const game = (['box', 'reaction', 'memory', 'brake'].includes(params.game ?? '') ? params.game : null) as GameId | null;
  const titles: Record<GameId, string> = { box: 'Tagesbox', reaction: 'Reaktionstest', memory: 'Schilder-Memory', brake: 'Bremsweg-Schätzen' };
  const locked = game && game !== 'box' && !(state.wallet.inventory[ITEM_OF[game]] ?? 0);
  return (
    <Screen>
      <Header title={game ? titles[game] : 'Mini-Spiel'} onClose={goBack} />
      {!game || locked ? (
        <Card style={{ alignItems: 'center', gap: space.md }}>
          <T v="h2">{locked ? 'Noch nicht freigeschaltet' : 'Dieses Spiel gibt es noch nicht'}</T>
          <Button label="Zum Shop" onPress={() => router.replace({ pathname: '/shop', params: { tab: 'minigame' } })} />
        </Card>
      ) : game === 'box' ? <DailyBox /> : game === 'reaction' ? <Reaction /> : game === 'memory' ? <Memory /> : <Brake />}
    </Screen>
  );
}

/** Belohnung am Spielende (einmal am Tag je Spiel) und Bestleistung. */
function useFinish(gameId: string, lowerIsBetter: boolean) {
  const store = useStore();
  const [res, setRes] = useState<{ coins: number; best: boolean } | null>(null);
  const finish = (score: number) => {
    const o = store.playedMinigame(gameId, score, lowerIsBetter);
    setRes({ coins: coinsOf(o.rewards), best: o.newBest });
  };
  return { res, finish, reset: () => setRes(null), best: store.state.minigames.best[gameId] };
}

function ResultLine({ res }: { res: { coins: number; best: boolean } | null }) {
  const { c } = useTheme();
  if (!res) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm }}>
      {res.best && <T v="h3" color={c.success}>Neue Bestleistung!</T>}
      {res.coins > 0 ? <><Coin size={20} /><T v="h3" color={c.coin}>+{res.coins}</T></> : <T v="small" color={c.textFaint}>Coins gibt es pro Spiel einmal am Tag.</T>}
    </View>
  );
}

/* ───────── Tagesbox ───────── */

function DailyBox() {
  const store = useStore();
  const { c } = useTheme();
  const router = useRouter();
  const [prize, setPrize] = useState<{ choice: number; prize: BoxPrize } | null>(null);
  const opened = store.state.dailyBoxDay === today();
  const pick = (i: number) => {
    const p = store.openBox(i);
    if (p) setPrize({ choice: i, prize: p });
  };
  if (opened && !prize) return <Card style={{ alignItems: 'center', gap: space.md }}><T v="h2">Heute schon geöffnet</T><T color={c.textMuted}>Morgen wartet eine neue Box.</T></Card>;
  if (!opened && !prize && !(store.state.daily.day === today() && store.state.daily.goalReached)) {
    return <Card style={{ alignItems: 'center', gap: space.md }}><T v="h2">Noch verschlossen</T><T color={c.textMuted} style={{ textAlign: 'center' }}>Erreiche zuerst dein Tagesziel, dann öffnet sich die Box.</T><Button label="Tagesquiz starten" onPress={() => router.replace({ pathname: '/quiz', params: { mode: 'adaptive' } })} /></Card>;
  }
  return (
    <View style={{ gap: space.lg }}>
      <T v="h2" style={{ textAlign: 'center' }}>{prize ? 'Glückwunsch!' : 'Wähle eine Box'}</T>
      <View style={{ flexDirection: 'row', gap: space.md, justifyContent: 'center' }}>
        {[0, 1, 2].map((i) => (
          <Pressable key={i} disabled={!!prize} onPress={() => pick(i)} accessibilityRole="button" accessibilityLabel={`Box ${i + 1}`}
            style={{ flex: 1, maxWidth: 110, aspectRatio: 0.85, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 2,
              borderColor: prize?.choice === i ? c.coin : c.cardBorder, backgroundColor: prize?.choice === i ? c.coinSoft : c.card, opacity: prize && prize.choice !== i ? 0.4 : 1 }}>
            <Icon name="gift" size={48} color={c.coin} />
          </Pressable>
        ))}
      </View>
      {prize && (
        <Card style={{ alignItems: 'center', gap: space.sm, borderColor: c.coin }}>
          {prize.prize.kind === 'coins'
            ? <><Coin size={48} /><T v="h1">+{prize.prize.amount} Coins</T></>
            : <><IconBubble name="bulb" color={c.coin} bg={c.coinSoft} size={56} /><T v="h2">{prize.prize.itemId === 'powerup_tipp' ? 'Ein Tipp-Power-Up' : 'Ein 50:50-Joker'}</T><T v="small" color={c.textMuted}>Liegt in deinem Vorrat und ist im Quiz einsetzbar.</T></>}
        </Card>
      )}
    </View>
  );
}

/* ───────── Reaktionstest ───────── */

const ROUNDS = 5;
function Reaction() {
  const { c } = useTheme();
  const { res, finish, reset, best } = useFinish('game_reaktion', true);
  const [phase, setPhase] = useState<'idle' | 'wait' | 'go' | 'early' | 'done'>('idle');
  const [times, setTimes] = useState<number[]>([]);
  const goAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const arm = () => {
    setPhase('wait');
    timer.current = setTimeout(() => { goAt.current = Date.now(); setPhase('go'); }, 1200 + Math.random() * 2800);
  };
  const tap = () => {
    if (phase === 'idle' || phase === 'early') { arm(); return; }
    if (phase === 'wait') { if (timer.current) clearTimeout(timer.current); setPhase('early'); return; }
    if (phase === 'go') {
      const t = [...times, Date.now() - goAt.current];
      setTimes(t);
      if (t.length >= ROUNDS) { setPhase('done'); finish(Math.round(t.reduce((a, b) => a + b, 0) / t.length)); } else setPhase('idle');
    }
  };
  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
  const color = phase === 'go' ? c.danger : phase === 'wait' ? c.success : phase === 'early' ? c.warn : c.card;
  const label = phase === 'go' ? 'BREMSEN!' : phase === 'wait' ? 'Warte auf Rot …' : phase === 'early' ? 'Zu früh! Tippen für neuen Versuch' : phase === 'done' ? 'Fertig' : times.length ? `Versuch ${times.length + 1} von ${ROUNDS}: Tippen` : 'Tippen zum Start';

  if (phase === 'done') {
    const reactionMeters = (kmh: number) => ((kmh / 3.6) * (avg / 1000)).toFixed(1).replace('.', ',');
    return (
      <View style={{ gap: space.md }}>
        <Card style={{ alignItems: 'center', gap: space.sm }}>
          <T v="small" color={c.textMuted}>Deine Reaktionszeit im Schnitt</T>
          <T style={{ fontSize: 48, fontWeight: '800' }}>{avg} ms</T>
          <ResultLine res={res} />
          {best !== undefined && <T v="small" color={c.textFaint}>Bestzeit: {Math.min(best, avg)} ms</T>}
        </Card>
        <Card style={{ gap: space.sm }}>
          <T v="h3">Was heißt das auf der Straße?</T>
          <T color={c.textMuted}>In deiner Reaktionszeit fährt das Auto ungebremst weiter: bei 50 km/h {reactionMeters(50)} m, bei 100 km/h {reactionMeters(100)} m.</T>
          <T v="small" color={c.textMuted}>Hier hast du auf ein Signal gewartet. Im echten Verkehr kommt die Gefahr überraschend, dazu Blick, Erkennen und Fußwechsel. Deshalb rechnet die Faustformel mit 1 Sekunde: Reaktionsweg = (Tempo ÷ 10) × 3, also 15 m bei 50 km/h.</T>
        </Card>
        <Button label="Nochmal" onPress={() => { setTimes([]); reset(); setPhase('idle'); }} />
      </View>
    );
  }
  return (
    <View style={{ gap: space.md }}>
      <T color={c.textMuted}>Tippe, sobald das Feld rot wird. {ROUNDS} Versuche, gewertet wird der Durchschnitt.</T>
      <Pressable {...(Platform.OS === "web" ? { onPress: tap } : { onPressIn: tap })} accessibilityRole="button" accessibilityLabel={label}
        style={{ height: 320, borderRadius: radius.lg, backgroundColor: color, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.cardBorder }}>
        <Icon name={phase === 'go' ? 'sign' : 'clock'} size={56} color="#fff" />
        <T v="h2" style={{ marginTop: space.md, textAlign: 'center', paddingHorizontal: space.lg }}>{label}</T>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: space.sm, justifyContent: 'center' }}>
        {Array.from({ length: ROUNDS }, (_, i) => <T key={i} v="small" color={times[i] ? c.text : c.textFaint}>{times[i] ? `${times[i]} ms` : '–'}</T>)}
      </View>
    </View>
  );
}

/* ───────── Schilder-Memory ───────── */

/** Eigene Kurzbezeichnungen der Zeichen für das Memory. */
const SIGN_NAMES: Record<string, string> = {
  z101: 'Gefahrstelle', z102: 'Kreuzung: rechts vor links', z131: 'Ampel voraus', z201: 'Andreaskreuz (Bahnübergang)', z205: 'Vorfahrt gewähren',
  z206: 'Halt! Vorfahrt gewähren', z301: 'Vorfahrt an der nächsten Kreuzung', z306: 'Vorfahrtstraße', z307: 'Ende der Vorfahrtstraße',
  z274: 'Höchstgeschwindigkeit', z282: 'Ende aller Streckenverbote', z250: 'Verbot für Fahrzeuge aller Art', z267: 'Verbot der Einfahrt',
  z283: 'Absolutes Haltverbot', z286: 'Eingeschränktes Haltverbot', z314: 'Parken', z310: 'Ortsanfang', z311: 'Ortsende', z2741: 'Tempo-30-Zone',
  z220: 'Einbahnstraße', z209: 'Vorgeschrieben: rechts', z222: 'Rechts vorbei', z276: 'Überholverbot', z237: 'Radweg', z720: 'Grünpfeil'
};
interface MemCard { key: string; code: string; kind: 'sign' | 'text' }

function Memory() {
  const { c } = useTheme();
  const { res, finish, reset, best } = useFinish('game_schilder_memory', true);
  const deal = () => {
    const rng = seededRng(Date.now() & 0xffffffff);
    const codes = shuffle(Object.keys(SIGN_NAMES), rng).slice(0, 6);
    return shuffle(codes.flatMap((code) => [{ key: `${code}-s`, code, kind: 'sign' as const }, { key: `${code}-t`, code, kind: 'text' as const }]), rng);
  };
  const [cards, setCards] = useState<MemCard[]>(deal);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const done = found.length === cards.length / 2;

  const flip = (i: number) => {
    const card = cards[i]!;
    if (open.includes(i) || found.includes(card.code) || open.length === 2) return;
    const o = [...open, i];
    setOpen(o);
    if (o.length === 2) {
      const m = moves + 1;
      setMoves(m);
      const [a, b] = o.map((k) => cards[k]!);
      if (a!.code === b!.code) {
        const f = [...found, a!.code];
        setTimeout(() => { setFound(f); setOpen([]); if (f.length === cards.length / 2) finish(m); }, 350);
      } else setTimeout(() => setOpen([]), 900);
    }
  };

  return (
    <View style={{ gap: space.md }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <T color={c.textMuted}>Paare: {found.length} / {cards.length / 2}</T>
        <T color={c.textMuted}>Züge: {moves}{best !== undefined ? ` · Bestwert ${best}` : ''}</T>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {cards.map((card, i) => {
          const shown = open.includes(i) || found.includes(card.code);
          return (
            <Pressable key={card.key} onPress={() => flip(i)} accessibilityRole="button" accessibilityLabel={shown ? (card.kind === 'text' ? SIGN_NAMES[card.code] : 'Verkehrszeichen') : 'Verdeckte Karte'}
              style={{ width: '31%', flexGrow: 1, aspectRatio: 0.8, borderRadius: radius.md, borderWidth: 2, alignItems: 'center', justifyContent: 'center', padding: 6,
                borderColor: found.includes(card.code) ? c.success : shown ? c.primary : c.cardBorder, backgroundColor: shown ? c.cardRaised : c.card }}>
              {!shown ? <Icon name="sign" size={30} color={c.textFaint} />
                : card.kind === 'sign' ? <SignImage code={card.code} size={64} />
                  : <T v="small" style={{ textAlign: 'center' }}>{SIGN_NAMES[card.code]}</T>}
            </Pressable>
          );
        })}
      </View>
      {done && (
        <Card style={{ alignItems: 'center', gap: space.sm }}>
          <T v="h2">Alle Paare in {moves} Zügen!</T>
          <ResultLine res={res} />
          <Button label="Neues Spiel" onPress={() => { setCards(deal()); setFound([]); setOpen([]); setMoves(0); reset(); }} />
        </Card>
      )}
    </View>
  );
}

/* ───────── Bremsweg-Schätzen ───────── */

type BrakeKind = 'reaction' | 'brake' | 'stop' | 'emergency';
const BRAKE_TEXT: Record<BrakeKind, string> = { reaction: 'Reaktionsweg', brake: 'Bremsweg (normale Bremsung)', stop: 'Anhalteweg (normale Bremsung)', emergency: 'Bremsweg bei Gefahrbremsung' };
const meters = (k: BrakeKind, v: number) => {
  const r = (v / 10) * 3, b = (v / 10) ** 2;
  return k === 'reaction' ? r : k === 'brake' ? b : k === 'stop' ? r + b : b / 2;
};
const formula = (k: BrakeKind, v: number) => {
  const t = v / 10;
  return k === 'reaction' ? `(${v} ÷ 10) × 3 = ${meters(k, v)} m`
    : k === 'brake' ? `(${v} ÷ 10) × (${v} ÷ 10) = ${meters(k, v)} m`
      : k === 'stop' ? `${t * 3} m Reaktionsweg + ${t * t} m Bremsweg = ${meters(k, v)} m`
        : `(${v} ÷ 10)² ÷ 2 = ${meters(k, v)} m`;
};
const fmt = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });

function Brake() {
  const { c } = useTheme();
  const { res, finish, reset } = useFinish('game_bremsweg_schaetzen', false);
  const make = () => {
    const rng = seededRng(Date.now() & 0xffffffff);
    const kinds: BrakeKind[] = ['reaction', 'brake', 'stop', 'emergency', 'stop', 'brake'];
    return kinds.map((k) => {
      const v = [30, 50, 60, 70, 80, 100, 120][Math.floor(rng() * 7)]!;
      const right = meters(k, v);
      const wrong = new Set<number>();
      for (const f of shuffle([0.5, 0.75, 1.5, 2, 1.25, 0.6], rng)) {
        const x = Math.round(right * f * 2) / 2;
        if (x !== right && x > 0) wrong.add(x);
        if (wrong.size === 3) break;
      }
      return { k, v, right, options: shuffle([right, ...wrong], rng) };
    });
  };
  const [rounds, setRounds] = useState(make);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const anim = useRef(new Animated.Value(0)).current;
  const r = rounds[i];

  const choose = (x: number) => {
    if (picked !== null || !r) return;
    setPicked(x);
    if (x === r.right) setScore((s) => s + 1);
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: false }).start();
  };
  const nextRound = () => {
    if (i + 1 >= rounds.length) { finish(score); setI(rounds.length); return; }
    setI(i + 1); setPicked(null);
  };

  if (!r) {
    return (
      <Card style={{ alignItems: 'center', gap: space.sm }}>
        <T v="h1">{score} von {rounds.length}</T>
        <T color={c.textMuted}>richtig geschätzt</T>
        <ResultLine res={res} />
        <Button label="Neue Runde" onPress={() => { setRounds(make()); setI(0); setPicked(null); setScore(0); reset(); }} />
      </Card>
    );
  }
  return (
    <View style={{ gap: space.md }}>
      <T v="small" color={c.textMuted}>Runde {i + 1} von {rounds.length} · {score} richtig</T>
      <Card style={{ alignItems: 'center', gap: space.sm }}>
        <T style={{ fontSize: 44, fontWeight: '800' }}>{r.v} km/h</T>
        <T v="h3" style={{ textAlign: 'center' }}>Wie lang ist der {BRAKE_TEXT[r.k]}?</T>
        <T v="small" color={c.textFaint}>Nach den Faustformeln der Fahrschule</T>
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {r.options.map((x) => {
          const isRight = x === r.right;
          const border = picked === null ? c.cardBorder : isRight ? c.success : picked === x ? c.danger : c.cardBorder;
          return (
            <Pressable key={x} onPress={() => choose(x)} accessibilityRole="button" accessibilityLabel={`${fmt(x)} Meter`}
              style={{ width: '48%', flexGrow: 1, height: 64, borderRadius: radius.md, borderWidth: 2, borderColor: border, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>
              <T v="h2">{fmt(x)} m</T>
            </Pressable>
          );
        })}
      </View>
      {picked !== null && (
        <Animated.View style={{ opacity: anim }}>
          <Card style={{ gap: space.sm, borderColor: picked === r.right ? c.success : c.warn }}>
            <T v="h3" color={picked === r.right ? c.success : c.warn}>{picked === r.right ? 'Richtig!' : `Richtig wären ${fmt(r.right)} m`}</T>
            <T color={c.textMuted}>{formula(r.k, r.v)}</T>
            <Button label={i + 1 >= rounds.length ? 'Auswertung' : 'Weiter'} icon="arrow" onPress={nextRound} />
          </Card>
        </Animated.View>
      )}
    </View>
  );
}
