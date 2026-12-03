import AsyncStorage from '@react-native-async-storage/async-storage';
import { bank } from '@fahrschule/content';
import {
  assessReadiness, attestOfficialCatalog, buy, CHALLENGE_POOL, completeOnboarding, completeSession, dayNumberFromDate, deserializeState,
  equip as equipItem, newLearnerState, newlyAffordable, openDailyBox, recordAdReward, recordAnswer, recordExam, recordMinigame, serializeState,
  useItem as consumeItem, WEEKLY_GOALS,
  type Achievement, type AnswerOptions, type BoxPrize, type BuyContext, type CosmeticSlot, type ExamInput, type LearnerState, type Outcome,
  type Profile, type PurchaseError, type Question, type RewardLine, type SessionSummary, type ShopItem
} from '@fahrschule/core';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

/**
 * App-weiter Lernstand. Die gesamte Logik liegt in @fahrschule/core; hier wird nur
 * gespeichert (lokal, AsyncStorage → im Web localStorage) und gefeiert.
 */
const STORAGE_KEY = 'fahrschule.lernstand.v1';

export const today = () => dayNumberFromDate(new Date());

/** Was die UI nach einer Aktion kurz einblendet. */
export interface Celebration {
  id: number;
  kind: 'level' | 'achievement' | 'streak' | 'goal' | 'challenge' | 'mastery' | 'ad';
  title: string;
  detail: string;
  coins: number;
}

interface Store {
  ready: boolean;
  state: LearnerState;
  celebrations: Celebration[];
  dismissCelebration: (id: number) => void;
  answer: (q: Question, correct: boolean, timeMs: number, opts?: AnswerOptions) => Outcome;
  finishSession: (summary: SessionSummary, opts?: AnswerOptions) => Outcome;
  playedMinigame: (gameId: string, score: number | null, lowerIsBetter?: boolean) => Outcome & { newBest: boolean };
  openBox: (choice: number) => BoxPrize | null;
  /** Belohnung für ein vollständig angesehenes Rewarded-Video; null, wenn das Limit erreicht ist */
  rewardAdView: () => Outcome | null;
  /** Kaufkontext (Tag, Bereitschaft) für Preise und Spezial-Artikel */
  buyContext: () => BuyContext;
  /** „Du hast genug Coins für …“ nach einem Erfolg */
  affordableSince: (balanceBefore: number) => ShopItem | null;
  finishExam: (input: ExamInput) => Outcome;
  onboard: (profile: Profile) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  purchase: (itemId: string) => PurchaseError | null;
  equip: (itemId: string) => void;
  unequip: (slot: CosmeticSlot) => void;
  spend: (itemId: string) => boolean;
  attestCatalog: () => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

let celebrationId = 1;
function toCelebrations(o: Outcome): Celebration[] {
  const out: Celebration[] = [];
  if (o.levelUp) {
    const line = o.rewards.find((r) => r.reason === 'level_up' && r.ref === String(o.levelUp));
    out.push({ id: celebrationId++, kind: 'level', title: `Level ${o.levelUp} erreicht!`, detail: 'Weiter so – jedes Level bringt dich näher an die Prüfung.', coins: line?.coins ?? 0 });
  }
  for (const a of o.unlocked) out.push({ id: celebrationId++, kind: 'achievement', title: `Abzeichen: ${a.name}`, detail: a.description, coins: a.coins });
  for (const r of o.rewards) {
    if (r.reason === 'streak_milestone') out.push({ id: celebrationId++, kind: 'streak', title: `${r.ref} Tage in Folge!`, detail: 'Deine Serie wächst.', coins: r.coins });
    if (r.reason === 'daily_goal') out.push({ id: celebrationId++, kind: 'goal', title: 'Tagesziel geschafft', detail: 'Die Tagesbox wartet auf dich!', coins: r.coins });
    if (r.reason === 'challenge') out.push({ id: celebrationId++, kind: 'challenge', title: 'Challenge geschafft', detail: CHALLENGE_POOL.find((c) => c.id === r.ref)?.title ?? '', coins: r.coins });
    if (r.reason === 'all_challenges') out.push({ id: celebrationId++, kind: 'challenge', title: 'Alle Tages-Challenges!', detail: 'Komplett-Bonus für heute.', coins: r.coins });
    if (r.reason === 'weekly_goal') out.push({ id: celebrationId++, kind: 'challenge', title: 'Wochenziel erreicht', detail: WEEKLY_GOALS.find((g) => g.id === r.ref)?.title ?? '', coins: r.coins });
    if (r.reason === 'topic_mastered') out.push({ id: celebrationId++, kind: 'mastery', title: 'Thema gemeistert!', detail: bank.topics.find((t) => t.id === r.ref)?.name ?? '', coins: r.coins });
    if (r.reason === 'ad_reward') out.push({ id: celebrationId++, kind: 'ad', title: `+${r.coins} Coins`, detail: 'Danke fürs Anschauen des Videos!', coins: r.coins });
    if (r.reason === 'weakness_mastered') out.push({ id: celebrationId++, kind: 'mastery', title: 'Schwachstelle besiegt', detail: `„${bank.objectives.find((o) => o.id === r.ref)?.title ?? ''}“ sitzt jetzt.`, coins: r.coins });
  }
  return out;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LearnerState>(newLearnerState);
  const [ready, setReady] = useState(false);
  const [celebrations, setCelebrations] = useState<Celebration[]>([]);
  // Aktuellster Zustand für synchrone Aktionen (mehrere Aktionen hintereinander im selben Render).
  const ref = useRef(state);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => {
        const loaded = json ? deserializeState(json) : null;
        if (loaded) { ref.current = loaded; setState(loaded); }
      })
      .catch(() => { /* Speicher nicht lesbar: mit leerem Stand starten */ })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => { AsyncStorage.setItem(STORAGE_KEY, serializeState(state)).catch(() => {}); }, 250);
    return () => clearTimeout(t);
  }, [state, ready]);

  const commit = useCallback((next: LearnerState) => { ref.current = next; setState(next); }, []);
  const apply = useCallback((o: Outcome) => {
    commit(o.state);
    const c = toCelebrations(o);
    if (c.length) setCelebrations((prev) => [...prev, ...c]);
    return o;
  }, [commit]);

  const store = useMemo<Store>(() => ({
    ready,
    state,
    celebrations,
    dismissCelebration: (id) => setCelebrations((prev) => prev.filter((c) => c.id !== id)),
    answer: (q, correct, timeMs, opts) => apply(recordAnswer(ref.current, bank, q, correct, timeMs, today(), Date.now(), opts)),
    finishSession: (summary, opts) => apply(completeSession(ref.current, bank, summary, today(), Date.now(), opts)),
    playedMinigame: (gameId, score, lowerIsBetter) => {
      const o = recordMinigame(ref.current, bank, gameId, today(), Date.now(), score, lowerIsBetter);
      apply(o);
      return o;
    },
    openBox: (choice) => {
      const r = openDailyBox(ref.current, bank, today(), Date.now(), choice);
      if (!r) return null;
      apply(r.outcome);
      return r.prize;
    },
    rewardAdView: () => {
      const o = recordAdReward(ref.current, bank, Date.now());
      return o ? apply(o) : null;
    },
    buyContext: () => ({ day: today(), ready: assessReadiness(ref.current, bank, today()).status === 'ready' }),
    affordableSince: (before) => newlyAffordable(ref.current, before, { day: today(), ready: assessReadiness(ref.current, bank, today()).status === 'ready' }),
    finishExam: (input) => apply(recordExam(ref.current, bank, input, today(), Date.now())),
    onboard: (profile) => commit(completeOnboarding(ref.current, profile)),
    updateProfile: (patch) => commit({ ...ref.current, profile: { ...ref.current.profile, ...patch } }),
    purchase: (itemId) => {
      const r = buy(ref.current, itemId, Date.now(), { day: today(), ready: assessReadiness(ref.current, bank, today()).status === 'ready' });
      if (!r.ok) return r.error;
      commit(r.state);
      return null;
    },
    equip: (itemId) => {
      const w = equipItem(ref.current.wallet, itemId);
      if (w) commit({ ...ref.current, wallet: w });
    },
    unequip: (slot) => {
      const equipped = { ...ref.current.wallet.equipped };
      delete equipped[slot];
      commit({ ...ref.current, wallet: { ...ref.current.wallet, equipped } });
    },
    spend: (itemId) => {
      const s = consumeItem(ref.current, itemId);
      if (!s) return false;
      commit(s);
      return true;
    },
    attestCatalog: () => commit(attestOfficialCatalog(ref.current, today())),
    reset: () => { commit(newLearnerState()); setCelebrations([]); }
  }), [ready, state, celebrations, apply, commit]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore außerhalb von StoreProvider');
  return s;
}

export const coinsOf = (lines: RewardLine[]) => lines.reduce((s, l) => s + l.coins, 0);
export const xpOf = (lines: RewardLine[]) => lines.reduce((s, l) => s + l.xp, 0);
export type { Achievement };
