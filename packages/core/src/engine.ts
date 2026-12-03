import { newlyUnlocked, type Achievement, type AchievementSnapshot } from './gamification/achievements';
import { levelInfo, newStreak, registerActiveDay, type Streak } from './gamification/progression';
import { REWARDS, type RewardLine } from './gamification/rewards';
import { ITEM } from './gamification/shop';
import { consume, credit, newWallet, purchase, type PurchaseError, type Wallet } from './gamification/wallet';
import type { ProgressMap } from './analytics';
import type { Question, QuestionBank, QuestionId } from './model';
import { DEFAULT_PROFILE, STREAK_MIN_ANSWERS, type Profile } from './profile';
import type { EndReason, SessionSummary } from './quiz';
import type { ExamGrade } from './scoring';
import { applyAnswer, isMastered } from './srs';
import type { DayNumber } from './time';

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
}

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
    officialCatalogAttestedDay: null
  };
}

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
function learn(s: LearnerState, q: Question, correct: boolean, day: DayNumber, timeMs: number, reward: boolean, lines: RewardLine[]): LearnerState {
  const prev = s.progress[q.id];
  let p = applyAnswer(prev, correct, day, timeMs);
  if (reward) {
    if (!correct) lines.push({ reason: 'wrong_answer', ...REWARDS.wrongAnswer });
    else if (prev?.rewardedDay === day) lines.push({ reason: 'repeat_same_day', ...REWARDS.repeatSameDay });
    else {
      lines.push({ reason: 'correct_answer', ...REWARDS.correctAnswer });
      p = { ...p, rewardedDay: day };
    }
  }
  if (!isMastered(prev) && isMastered(p)) lines.push({ reason: 'question_mastered', ...REWARDS.questionMastered, ref: q.id });
  return {
    ...s,
    progress: { ...s.progress, [q.id]: p },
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
function settle(s: LearnerState, bank: QuestionBank, lines: RewardLine[], now: number, freezesUsed: number): Outcome {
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
export function recordAnswer(s: LearnerState, bank: QuestionBank, q: Question, correct: boolean, timeMs: number, day: DayNumber, now: number): Outcome {
  const lines: RewardLine[] = [];
  const state = learn(rollDay(s, day), q, correct, day, timeMs, true, lines);
  const d = checkDaily(state, day, lines);
  return settle(d.state, bank, lines, now, d.freezesUsed);
}

/** Eine Übungsrunde ist zu Ende. Zählt erst ab REWARDS.minSessionAnswers Antworten. */
export function completeSession(s: LearnerState, bank: QuestionBank, summary: SessionSummary, day: DayNumber, now: number): Outcome {
  const lines: RewardLine[] = [];
  let state = rollDay(s, day);
  if (summary.answered >= REWARDS.minSessionAnswers) {
    lines.push({ reason: 'session_completed', ...REWARDS.sessionCompleted });
    if (summary.correct === summary.answered) lines.push({ reason: 'perfect_session', ...REWARDS.perfectSessionBonus });
    state = { ...state, stats: { ...state.stats, sessionsCompleted: state.stats.sessionsCompleted + 1 } };
  }
  return settle(state, bank, lines, now, 0);
}

export interface ExamInput {
  grade: ExamGrade;
  questions: Question[];
  /** Antwortzeit je Frage in ms, gleiche Reihenfolge wie `questions` */
  timesMs: number[];
  durationSec: number;
  endReason: EndReason | null;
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
    state = learn(state, q, item.correct, day, input.timesMs[i] ?? 0, false, lines);
  });
  const perfect = grade.errorPoints === 0;
  const record: ExamRecord = {
    at: now, day,
    errorPoints: grade.errorPoints, fivePointErrors: grade.fivePointErrors,
    correctCount: grade.correctCount, total: grade.total, scorePct: grade.scorePct,
    passed: grade.passed, failReason: grade.failReason,
    durationSec: input.durationSec, endReason: input.endReason,
    questionIds: input.questions.map((q) => q.id),
    wrongIds: grade.items.filter((i) => !i.correct).map((i) => i.questionId)
  };
  // Eine abgebrochene Simulation wird nicht gewertet und nicht belohnt.
  if (input.endReason !== 'aborted') {
    state = {
      ...state,
      exams: [...state.exams, record].slice(-EXAM_HISTORY_LIMIT),
      stats: {
        ...state.stats,
        examsTaken: state.stats.examsTaken + 1,
        examsPassed: state.stats.examsPassed + (grade.passed ? 1 : 0),
        perfectExams: state.stats.perfectExams + (perfect ? 1 : 0)
      }
    };
    if (state.daily.rewardedExams < REWARDS.rewardedExamsPerDay) {
      lines.push({ reason: 'exam_completed', ...REWARDS.examCompleted });
      if (grade.passed) lines.push({ reason: 'exam_passed', ...REWARDS.examPassedBonus });
      if (perfect) lines.push({ reason: 'exam_perfect', ...REWARDS.examPerfectBonus });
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

export function buy(s: LearnerState, itemId: string, now: number): { ok: true; state: LearnerState } | { ok: false; error: PurchaseError } {
  const r = purchase(s.wallet, itemId, levelInfo(s.xp).level, now);
  return r.ok ? { ok: true, state: { ...s, wallet: r.wallet } } : r;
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
    exams: Array.isArray(r.exams) ? r.exams : []
  };
}

/** DSGVO Art. 15/20: Export aller gespeicherten Daten in lesbarer Form. */
export const exportPersonalData = (s: LearnerState): string => JSON.stringify(s, null, 2);
