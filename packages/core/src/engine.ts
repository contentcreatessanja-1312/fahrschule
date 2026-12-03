import { newlyUnlocked, type Achievement, type AchievementSnapshot } from './gamification/achievements';
import { levelInfo, newStreak, registerActiveDay, type Streak } from './gamification/progression';
import {
  dailyChallenges, newChallengeState, newWeeklyState, rollChallenges, rollWeekly, weeklyCounters, WEEKLY_GOALS,
  type ChallengeState, type DailyCounters, type WeeklyState
} from './gamification/challenges';
import { AD_REWARD, adRewardStatus, pruneAdViews } from './gamification/adRewards';
import { correctCoins, REWARDS, type RewardLine } from './gamification/rewards';
import { ITEM, itemById, priceOf, SHOP_ITEMS, type EffectKey, type ShopItem } from './gamification/shop';
import { consume, credit, newWallet, purchase, purchaseBlocker, type PurchaseError, type Wallet } from './gamification/wallet';
import { analyze, type ProgressMap } from './analytics';
import type { ObjectiveId, Question, QuestionBank, QuestionId } from './model';
import { DEFAULT_PROFILE, STREAK_MIN_ANSWERS, type Profile } from './profile';
import type { EndReason, SessionSummary } from './quiz';
import type { ExamGrade } from './scoring';
import { applyAnswer, isMastered } from './srs';
import { seededRng, type DayNumber } from './time';

/**
 * Lernstand eines Nutzers. Wird lokal gespeichert (local-first) und ist vollständig
 * JSON-serialisierbar. Alle Änderungen laufen über die Funktionen dieses Moduls, damit
 * Fortschritt, Coins, XP, Serie und Abzeichen immer zueinander passen.
 */
export const STATE_SCHEMA = 1;

export interface ExamRecord {
  at: number;
  day: DayNumber;
  errorPoints: number;
  fivePointErrors: number;
  correctCount: number;
  total: number;
  scorePct: number;
  passed: boolean;
  failReason: ExamGrade['failReason'];
  durationSec: number;
  endReason: EndReason | null;
  questionIds: QuestionId[];
  wrongIds: QuestionId[];
  /** Mit Hilfen (Zeitbonus, Erklärungs-Modus): Übungssimulation, zählt nicht für die Bereitschaft */
  assisted?: boolean;
}

/** Zeitlich wirkende Shop-Artikel: Ende der Wirkung als Zeitstempel (0 = inaktiv). */
export type Effects = Record<`${EffectKey}Until`, number>;

export interface LearnerState {
  schema: typeof STATE_SCHEMA;
  profile: Profile;
  onboarded: boolean;
  progress: ProgressMap;
  wallet: Wallet;
  xp: number;
  streak: Streak;
  daily: { day: DayNumber; answered: number; goalReached: boolean; rewardedExams: number };
  /** Abzeichen-ID → Zeitpunkt der Freischaltung */
  achievements: Record<string, number>;
  /** Älteste zuerst, auf EXAM_HISTORY_LIMIT gekürzt */
  exams: ExamRecord[];
  stats: { totalCorrect: number; totalAnswers: number; sessionsCompleted: number; examsTaken: number; examsPassed: number; perfectExams: number };
  /** Tag, an dem der Nutzer bestätigt hat, den amtlichen Fragenkatalog geübt zu haben */
  officialCatalogAttestedDay: DayNumber | null;
  effects: Effects;
  challenges: ChallengeState;
  weekly: WeeklyState;
  /** Lernziele, die als schwach erkannt wurden und noch nicht sicher sind */
  weakObjectives: ObjectiveId[];
  minigames: { rewardedDay: Record<string, DayNumber>; best: Record<string, number> };
  /** Tag, an dem die Tagesbox zuletzt geöffnet wurde */
  dailyBoxDay: DayNumber | null;
  /** Zeitstempel belohnter Rewarded-Videos (nur das aktuelle 24-h-Fenster) */
  adViews: number[];
}

export const EXAM_HISTORY_LIMIT = 50;

export function newLearnerState(profile: Profile = DEFAULT_PROFILE): LearnerState {
  return {
    schema: STATE_SCHEMA,
    profile,
    onboarded: false,
    progress: {},
    wallet: newWallet(),
    xp: 0,
    streak: newStreak(),
    daily: { day: -1, answered: 0, goalReached: false, rewardedExams: 0 },
    achievements: {},
    exams: [],
    stats: { totalCorrect: 0, totalAnswers: 0, sessionsCompleted: 0, examsTaken: 0, examsPassed: 0, perfectExams: 0 },
    officialCatalogAttestedDay: null,
    effects: { coinsUntil: 0, xpUntil: 0, mentorUntil: 0 },
    challenges: newChallengeState(),
    weekly: newWeeklyState(),
    weakObjectives: [],
    minigames: { rewardedDay: {}, best: {} },
    dailyBoxDay: null,
    adViews: []
  };
}

/** Schwelle: ab hier gilt ein Lernziel als schwach (mind. 3 gesehene Fragen). */
export const WEAK_OBJECTIVE = { minSeen: 3, errorRate: 0.4 } as const;
/** Ein schwaches Lernziel gilt als gemeistert, wenn 80 % gefestigt und kaum noch Fehler. */
export const MASTERED_OBJECTIVE = { masteredShare: 0.8, errorRate: 0.2 } as const;

/** Ergebnis jeder Zustandsänderung: neuer Zustand plus alles, was die UI feiern kann. */
export interface Outcome {
  state: LearnerState;
  rewards: RewardLine[];
  unlocked: Achievement[];
  /** Neues Level, falls aufgestiegen */
  levelUp: number | null;
  /** Streak-Schutz wurde verbraucht, um verpasste Tage zu überbrücken */
  freezesUsed: number;
}

/* ───────── interne Bausteine ───────── */

function rollDay(s: LearnerState, day: DayNumber): LearnerState {
  return s.daily.day === day ? s : { ...s, daily: { day, answered: 0, goalReached: false, rewardedExams: 0 } };
}

/** Fortschritt, Statistik und Tageszähler für eine beantwortete Frage. Belohnt nur, wenn `reward`. */
function learn(s: LearnerState, bank: QuestionBank, q: Question, correct: boolean, day: DayNumber, timeMs: number, reward: boolean, lines: RewardLine[]): LearnerState {
  const prev = s.progress[q.id];
  let p = applyAnswer(prev, correct, day, timeMs);
  if (reward) {
    if (!correct) lines.push({ reason: 'wrong_answer', ...REWARDS.wrongAnswer });
    else if (prev?.rewardedDay === day) lines.push({ reason: 'repeat_same_day', ...REWARDS.repeatSameDay });
    else {
      lines.push({ reason: 'correct_answer', coins: correctCoins(q.difficulty), xp: REWARDS.correctAnswer.xp });
      p = { ...p, rewardedDay: day };
    }
  }
  const progress = { ...s.progress, [q.id]: p };
  if (!isMastered(prev) && isMastered(p)) {
    lines.push({ reason: 'question_mastered', ...REWARDS.questionMastered, ref: q.id });
    if (bank.questions.every((x) => x.topic !== q.topic || isMastered(progress[x.id]))) lines.push({ reason: 'topic_mastered', ...REWARDS.topicMastered, ref: q.topic });
  }
  return {
    ...s,
    progress,
    stats: { ...s.stats, totalAnswers: s.stats.totalAnswers + 1, totalCorrect: s.stats.totalCorrect + (correct ? 1 : 0) },
    daily: { ...s.daily, answered: s.daily.answered + 1 }
  };
}

/** Tagesziel und Serie prüfen, nachdem Antworten gezählt wurden. */
function checkDaily(s: LearnerState, day: DayNumber, lines: RewardLine[]): { state: LearnerState; freezesUsed: number } {
  let state = s;
  let freezesUsed = 0;
  if (state.daily.answered >= STREAK_MIN_ANSWERS && state.streak.lastActiveDay !== day) {
    const u = registerActiveDay(state.streak, day, state.wallet.inventory[ITEM.streakFreeze] ?? 0);
    let wallet = state.wallet;
    for (let i = 0; i < u.freezesUsed; i++) wallet = consume(wallet, ITEM.streakFreeze) ?? wallet;
    freezesUsed = u.freezesUsed;
    state = { ...state, streak: u.streak, wallet };
    const milestone = REWARDS.streakMilestones[u.streak.current];
    if (u.counted && milestone) lines.push({ reason: 'streak_milestone', coins: milestone, xp: 0, ref: String(u.streak.current) });
  }
  if (!state.daily.goalReached && state.daily.answered >= state.profile.dailyGoal) {
    state = { ...state, daily: { ...state.daily, goalReached: true } };
    lines.push({ reason: 'daily_goal', ...REWARDS.dailyGoalReached });
  }
  return { state, freezesUsed };
}

/** Zähler der Tages-Challenges und Wochenziele fortschreiben. */
function bump(s: LearnerState, day: DayNumber, f: (c: DailyCounters) => Partial<DailyCounters>, wf?: (w: WeeklyState) => Partial<WeeklyState>): LearnerState {
  const c = rollChallenges(s.challenges, day);
  const w = rollWeekly(s.weekly, day);
  return { ...s, challenges: { ...c, counters: { ...c.counters, ...f(c.counters) } }, weekly: { ...w, ...(wf ? wf(w) : {}) } };
}

/** Erreichte Challenges und Wochenziele gutschreiben (jeweils einmal). */
function checkChallenges(s: LearnerState, day: DayNumber, lines: RewardLine[]): LearnerState {
  const c = rollChallenges(s.challenges, day);
  const w = rollWeekly(s.weekly, day);
  const done = [...c.done];
  const todays = dailyChallenges(day);
  for (const d of todays) {
    if (!done.includes(d.id) && c.counters[d.metric] >= d.target) {
      done.push(d.id);
      lines.push({ reason: 'challenge', coins: d.coins, xp: 10, ref: d.id });
    }
  }
  if (!done.includes('all') && todays.every((d) => done.includes(d.id))) {
    done.push('all');
    lines.push({ reason: 'all_challenges', ...REWARDS.allChallengesBonus });
  }
  const wdone = [...w.done];
  const wc = weeklyCounters(w);
  for (const g of WEEKLY_GOALS) {
    if (!wdone.includes(g.id) && wc[g.metric] >= g.target) {
      wdone.push(g.id);
      lines.push({ reason: 'weekly_goal', coins: g.coins, xp: 30, ref: g.id });
    }
  }
  return { ...s, challenges: { ...c, done }, weekly: { ...w, done: wdone } };
}

/** Schwache Lernziele erkennen und belohnen, sobald sie sicher sitzen. */
function updateWeakness(s: LearnerState, bank: QuestionBank, objectives: Iterable<ObjectiveId>, lines: RewardLine[]): LearnerState {
  const an = analyze(bank, s.progress);
  let weak = s.weakObjectives;
  for (const o of new Set(objectives)) {
    const st = an.objectives[o];
    if (!st) continue;
    const listed = weak.includes(o);
    if (!listed && st.seen >= WEAK_OBJECTIVE.minSeen && st.errorRate >= WEAK_OBJECTIVE.errorRate) weak = [...weak, o];
    else if (listed && st.masteredShare >= MASTERED_OBJECTIVE.masteredShare && st.errorRate <= MASTERED_OBJECTIVE.errorRate) {
      weak = weak.filter((x) => x !== o);
      lines.push({ reason: 'weakness_mastered', ...REWARDS.weaknessMastered, ref: o });
    }
  }
  return weak === s.weakObjectives ? s : { ...s, weakObjectives: weak };
}

export const effectActive = (s: LearnerState, key: EffectKey, now: number): boolean => now < s.effects[`${key}Until`];

export function achievementSnapshot(s: LearnerState, bank: QuestionBank): AchievementSnapshot {
  let mastered = 0, signs = 0, signsMastered = 0;
  const topicOpen = new Map<string, boolean>();
  for (const q of bank.questions) {
    const m = isMastered(s.progress[q.id]);
    if (m) mastered++;
    if (q.media?.kind === 'sign') { signs++; if (m) signsMastered++; }
    if (!m) topicOpen.set(q.topic, true);
    else if (!topicOpen.has(q.topic)) topicOpen.set(q.topic, false);
  }
  let passedInRow = 0;
  for (let i = s.exams.length - 1; i >= 0 && s.exams[i]?.passed; i--) passedInRow++;
  return {
    totalCorrect: s.stats.totalCorrect,
    totalAnswers: s.stats.totalAnswers,
    bestStreak: s.streak.best,
    sessionsCompleted: s.stats.sessionsCompleted,
    examsTaken: s.stats.examsTaken,
    examsPassed: s.stats.examsPassed,
    perfectExams: s.stats.perfectExams,
    passedInRow,
    masteredQuestions: mastered,
    totalQuestions: bank.questions.length,
    masteredSignQuestions: signsMastered,
    totalSignQuestions: signs,
    topicsMastered: [...topicOpen.values()].filter((open) => !open).length,
    level: levelInfo(s.xp).level
  };
}

/** Bucht Belohnungen, prüft Level-Aufstieg und Abzeichen. */
function settle(s: LearnerState, bank: QuestionBank, lines: RewardLine[], now: number, freezesUsed: number, multiplier = 1): Outcome {
  // Booster: doppelte Coins (nicht mit Fokus-Session multipliziert, höchstens ×2) und doppelte XP
  const coinMult = Math.max(multiplier, effectActive(s, 'coins', now) ? 2 : 1);
  const xpMult = effectActive(s, 'xp', now) ? 2 : 1;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i] as RewardLine;
    // Video-Belohnungen sind fest und werden nie vervielfacht
    if (l.reason === 'ad_reward') continue;
    if ((coinMult > 1 && l.coins > 0) || (xpMult > 1 && l.xp > 0)) lines[i] = { ...l, coins: l.coins * coinMult, xp: l.xp * xpMult, boosted: true };
  }
  const before = levelInfo(s.xp).level;
  const xp = s.xp + lines.reduce((sum, l) => sum + l.xp, 0);
  const after = levelInfo(xp).level;
  for (let l = before + 1; l <= after; l++) lines.push({ reason: 'level_up', ...REWARDS.levelUp, ref: String(l) });
  let state: LearnerState = { ...s, xp };
  const unlocked = newlyUnlocked(achievementSnapshot(state, bank), state.achievements);
  if (unlocked.length) {
    const achievements = { ...state.achievements };
    for (const a of unlocked) {
      achievements[a.id] = now;
      lines.push({ reason: 'achievement', coins: a.coins, xp: 0, ref: a.id });
    }
    state = { ...state, achievements };
  }
  return { state: { ...state, wallet: credit(state.wallet, lines, now) }, rewards: lines, unlocked, levelUp: after > before ? after : null, freezesUsed };
}

/* ───────── öffentliche Ereignisse ───────── */

/** Eine Übungsfrage wurde beantwortet (Sofort-Feedback-Modi). */
export interface AnswerOptions {
  /** Coin-Multiplikator dieser Runde (Fokus-Session: 2) */
  multiplier?: number;
}

export function recordAnswer(s: LearnerState, bank: QuestionBank, q: Question, correct: boolean, timeMs: number, day: DayNumber, now: number, opts: AnswerOptions = {}): Outcome {
  const lines: RewardLine[] = [];
  const wasWeak = q.objectives.some((o) => s.weakObjectives.includes(o));
  let state = learn(rollDay(s, day), bank, q, correct, day, timeMs, true, lines);
  state = updateWeakness(state, bank, q.objectives, lines);
  state = bump(state, day, (c) => {
    const run = correct ? c.run + 1 : 0;
    return {
      answered: c.answered + 1,
      correct: c.correct + (correct ? 1 : 0),
      run,
      bestRun: Math.max(c.bestRun, run),
      signCorrect: c.signCorrect + (correct && q.media?.kind === 'sign' ? 1 : 0),
      weakAnswered: c.weakAnswered + (wasWeak ? 1 : 0)
    };
  }, (w) => ({ answered: w.answered + 1, days: w.days.includes(day) ? w.days : [...w.days, day] }));
  state = checkChallenges(state, day, lines);
  const d = checkDaily(state, day, lines);
  return settle(d.state, bank, lines, now, d.freezesUsed, opts.multiplier);
}

/** Eine Übungsrunde ist zu Ende. Zählt erst ab REWARDS.minSessionAnswers Antworten. */
export function completeSession(s: LearnerState, bank: QuestionBank, summary: SessionSummary, day: DayNumber, now: number, opts: AnswerOptions = {}): Outcome {
  const lines: RewardLine[] = [];
  let state = rollDay(s, day);
  if (summary.answered >= REWARDS.minSessionAnswers) {
    const perfect = summary.correct === summary.answered;
    lines.push({ reason: 'session_completed', ...REWARDS.sessionCompleted });
    if (perfect) lines.push({ reason: 'perfect_session', ...REWARDS.perfectSessionBonus });
    state = { ...state, stats: { ...state.stats, sessionsCompleted: state.stats.sessionsCompleted + 1 } };
    state = bump(state, day, (c) => ({ sessions: c.sessions + 1, perfectSessions: c.perfectSessions + (perfect ? 1 : 0) }));
    state = checkChallenges(state, day, lines);
  }
  return settle(state, bank, lines, now, 0, opts.multiplier);
}

export interface ExamInput {
  grade: ExamGrade;
  questions: Question[];
  /** Antwortzeit je Frage in ms, gleiche Reihenfolge wie `questions` */
  timesMs: number[];
  durationSec: number;
  endReason: EndReason | null;
  /** Mit Zeitbonus oder Erklärungs-Modus gespielt */
  assisted?: boolean;
}

/**
 * Eine Prüfungssimulation wurde abgegeben. Jede Antwort fließt in die Wiederholungsplanung ein
 * (eine Prüfung ist ein ehrlicher Wissenstest), Coins gibt es aber nur für das Gesamtergebnis.
 * Unbeantwortete Fragen zählen wie in der echten Prüfung als falsch.
 */
export function recordExam(s: LearnerState, bank: QuestionBank, input: ExamInput, day: DayNumber, now: number): Outcome {
  const lines: RewardLine[] = [];
  let state = rollDay(s, day);
  const { grade } = input;
  input.questions.forEach((q, i) => {
    const item = grade.items[i];
    if (!item || item.questionId !== q.id) throw new Error('Auswertung passt nicht zu den Fragen.');
    state = learn(state, bank, q, item.correct, day, input.timesMs[i] ?? 0, false, lines);
  });
  state = updateWeakness(state, bank, input.questions.flatMap((q) => q.objectives), lines);
  const assisted = !!input.assisted;
  const perfect = grade.errorPoints === 0;
  const record: ExamRecord = {
    at: now, day,
    errorPoints: grade.errorPoints, fivePointErrors: grade.fivePointErrors,
    correctCount: grade.correctCount, total: grade.total, scorePct: grade.scorePct,
    passed: grade.passed, failReason: grade.failReason,
    durationSec: input.durationSec, endReason: input.endReason,
    questionIds: input.questions.map((q) => q.id),
    wrongIds: grade.items.filter((i) => !i.correct).map((i) => i.questionId),
    ...(assisted ? { assisted: true } : {})
  };
  // Eine abgebrochene Simulation wird nicht gewertet und nicht belohnt.
  if (input.endReason !== 'aborted') {
    state = {
      ...state,
      exams: [...state.exams, record].slice(-EXAM_HISTORY_LIMIT),
      stats: {
        ...state.stats,
        examsTaken: state.stats.examsTaken + 1,
        examsPassed: state.stats.examsPassed + (grade.passed && !assisted ? 1 : 0),
        perfectExams: state.stats.perfectExams + (perfect && !assisted ? 1 : 0)
      }
    };
    state = bump(state, day, (c) => ({ exams: c.exams + 1 }), (w) => ({ examsPassed: w.examsPassed + (grade.passed && !assisted ? 1 : 0) }));
    state = checkChallenges(state, day, lines);
    if (state.daily.rewardedExams < REWARDS.rewardedExamsPerDay) {
      lines.push({ reason: 'exam_completed', ...REWARDS.examCompleted });
      // Bonus für Bestehen nur ohne Hilfen
      if (grade.passed && !assisted) lines.push({ reason: 'exam_passed', ...REWARDS.examPassedBonus });
      if (perfect && !assisted) lines.push({ reason: 'exam_perfect', ...REWARDS.examPerfectBonus });
      state = { ...state, daily: { ...state.daily, rewardedExams: state.daily.rewardedExams + 1 } };
    }
  }
  const d = checkDaily(state, day, lines);
  return settle(d.state, bank, lines, now, d.freezesUsed);
}

/** Fragen der letzten Simulationen, damit neue Simulationen andere Fragen bevorzugen. */
export function recentExamQuestionIds(s: LearnerState, lastN = 3): Set<QuestionId> {
  return new Set(s.exams.slice(-lastN).flatMap((e) => e.questionIds));
}

/* ───────── Shop und Profil ───────── */

export interface BuyContext {
  day?: DayNumber | null;
  /** Bereitschafts-Check steht auf „bereit“ (für Spezial-Artikel) */
  ready?: boolean;
}

/** Kauft einen Artikel; zeitlich wirkende Artikel werden sofort aktiviert (Laufzeit addiert sich). */
export function buy(s: LearnerState, itemId: string, now: number, ctx: BuyContext = {}): { ok: true; state: LearnerState; item: ShopItem; price: number } | { ok: false; error: PurchaseError } {
  const r = purchase(s.wallet, itemId, { level: levelInfo(s.xp).level, day: ctx.day ?? null, ready: ctx.ready }, now);
  if (!r.ok) return r;
  let state: LearnerState = { ...s, wallet: r.wallet };
  if (r.item.kind === 'timed' && r.item.effect) {
    const key = `${r.item.effect.key}Until` as const;
    state = { ...state, effects: { ...state.effects, [key]: Math.max(now, state.effects[key]) + r.item.effect.minutes * 60_000 } };
  }
  return { ok: true, state, item: r.item, price: r.price };
}

/**
 * „Du hast genug Coins für …“: der teuerste Artikel, der mit dem neuen Kontostand
 * erstmals erreichbar ist. Power-Ups gehen vor.
 */
export function newlyAffordable(s: LearnerState, balanceBefore: number, ctx: BuyContext = {}): ShopItem | null {
  const day = ctx.day ?? null;
  const pc = { level: levelInfo(s.xp).level, day, ready: ctx.ready };
  const fresh = SHOP_ITEMS.filter((i) => {
    const p = priceOf(i, day);
    return p > balanceBefore && purchaseBlocker(s.wallet, i, pc) === null;
  });
  const rank = (i: ShopItem) => (i.category === 'powerup' ? 1 : 0);
  return fresh.sort((a, b) => rank(b) - rank(a) || priceOf(b, day) - priceOf(a, day))[0] ?? null;
}

/* ───────── Rewarded-Videos ───────── */

/**
 * Ein Rewarded-Video wurde vollständig angesehen (AdMob meldet „earned reward“).
 * Gibt null zurück, wenn das Limit im 24-Stunden-Fenster erreicht ist.
 */
export function recordAdReward(s: LearnerState, bank: QuestionBank, now: number): Outcome | null {
  if (adRewardStatus(s.adViews, now).remaining <= 0) return null;
  const state: LearnerState = { ...s, adViews: [...pruneAdViews(s.adViews, now), now] };
  return settle(state, bank, [{ reason: 'ad_reward', coins: AD_REWARD.coins, xp: 0 }], now, 0);
}

/* ───────── Mini-Spiele und Tagesbox ───────── */

/**
 * Ein Mini-Spiel wurde gespielt. Coins gibt es pro Spiel einmal am Tag; die Bestleistung
 * wird gespeichert (`lowerIsBetter` z. B. für Reaktionszeiten).
 */
export function recordMinigame(s: LearnerState, bank: QuestionBank, gameId: string, day: DayNumber, now: number, score: number | null = null, lowerIsBetter = false): Outcome & { newBest: boolean } {
  const lines: RewardLine[] = [];
  let state = rollDay(s, day);
  if (state.minigames.rewardedDay[gameId] !== day) {
    lines.push({ reason: 'minigame', ...REWARDS.minigamePlayed, ref: gameId });
    state = { ...state, minigames: { ...state.minigames, rewardedDay: { ...state.minigames.rewardedDay, [gameId]: day } } };
  }
  let newBest = false;
  if (score !== null) {
    const prev = state.minigames.best[gameId];
    newBest = prev === undefined || (lowerIsBetter ? score < prev : score > prev);
    if (newBest) state = { ...state, minigames: { ...state.minigames, best: { ...state.minigames.best, [gameId]: score } } };
  }
  state = bump(state, day, (c) => ({ minigames: c.minigames + 1 }));
  state = checkChallenges(state, day, lines);
  return { ...settle(state, bank, lines, now, 0), newBest };
}

export type BoxPrize = { kind: 'coins'; amount: number } | { kind: 'item'; itemId: string };

/** Die Tagesbox lässt sich einmal am Tag öffnen, sobald das Tagesziel erreicht ist. */
export const canOpenDailyBox = (s: LearnerState, day: DayNumber): boolean =>
  s.daily.day === day && s.daily.goalReached && s.dailyBoxDay !== day;

export function openDailyBox(s: LearnerState, bank: QuestionBank, day: DayNumber, now: number, choice: number): { outcome: Outcome; prize: BoxPrize } | null {
  if (!canOpenDailyBox(s, day)) return null;
  const rng = seededRng(day * 97 + choice * 13 + 5);
  const r = rng();
  let prize: BoxPrize =
    r < 0.05 ? { kind: 'coins', amount: 100 }
      : r < 0.65 ? { kind: 'coins', amount: 15 + Math.floor(rng() * 26) }
        : r < 0.85 ? { kind: 'item', itemId: ITEM.tip }
          : { kind: 'item', itemId: ITEM.joker5050 };
  let state: LearnerState = { ...s, dailyBoxDay: day };
  if (prize.kind === 'item') {
    const item = itemById(prize.itemId);
    const have = state.wallet.inventory[prize.itemId] ?? 0;
    if (item?.maxStack !== undefined && have >= item.maxStack) prize = { kind: 'coins', amount: 30 };
    else state = { ...state, wallet: { ...state.wallet, inventory: { ...state.wallet.inventory, [prize.itemId]: have + 1 } } };
  }
  const lines: RewardLine[] = prize.kind === 'coins' ? [{ reason: 'daily_box', coins: prize.amount, xp: 0 }] : [];
  return { outcome: settle(state, bank, lines, now, 0), prize };
}

/** Verbraucht einen Joker oder ein Extra-Leben. null, wenn keiner vorhanden ist. */
export function useItem(s: LearnerState, itemId: string): LearnerState | null {
  const wallet = consume(s.wallet, itemId);
  return wallet ? { ...s, wallet } : null;
}

export function completeOnboarding(s: LearnerState, profile: Profile): LearnerState {
  return { ...s, profile, onboarded: true };
}

export function attestOfficialCatalog(s: LearnerState, day: DayNumber): LearnerState {
  return { ...s, officialCatalogAttestedDay: day };
}

/* ───────── Speichern und Laden ───────── */

export const serializeState = (s: LearnerState): string => JSON.stringify(s);

/**
 * Lädt einen gespeicherten Zustand. Fehlende Felder (ältere App-Versionen) werden mit
 * Standardwerten ergänzt; unlesbare Daten ergeben null, damit die App neu beginnen kann,
 * statt abzustürzen.
 */
export function deserializeState(json: string): LearnerState | null {
  let raw: unknown;
  try { raw = JSON.parse(json); } catch { return null; }
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<LearnerState> & { schema?: number };
  if (typeof r.schema !== 'number' || r.schema > STATE_SCHEMA) return null;
  const base = newLearnerState();
  return {
    ...base,
    ...r,
    schema: STATE_SCHEMA,
    profile: { ...base.profile, ...r.profile },
    wallet: { ...base.wallet, ...r.wallet },
    streak: { ...base.streak, ...r.streak },
    daily: { ...base.daily, ...r.daily },
    stats: { ...base.stats, ...r.stats },
    progress: r.progress ?? {},
    achievements: r.achievements ?? {},
    exams: Array.isArray(r.exams) ? r.exams : [],
    effects: { ...base.effects, ...r.effects },
    challenges: r.challenges ? { ...base.challenges, ...r.challenges, counters: { ...base.challenges.counters, ...r.challenges.counters } } : base.challenges,
    weekly: r.weekly ? { ...base.weekly, ...r.weekly } : base.weekly,
    weakObjectives: Array.isArray(r.weakObjectives) ? r.weakObjectives : [],
    minigames: { ...base.minigames, ...r.minigames },
    dailyBoxDay: r.dailyBoxDay ?? null,
    adViews: Array.isArray(r.adViews) ? r.adViews.filter((t) => typeof t === 'number') : []
  };
}

/** DSGVO Art. 15/20: Export aller gespeicherten Daten in lesbarer Form. */
export const exportPersonalData = (s: LearnerState): string => JSON.stringify(s, null, 2);
