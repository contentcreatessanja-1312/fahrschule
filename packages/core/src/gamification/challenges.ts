import { seededRng, shuffle, type DayNumber } from '../time';
import { weekOf } from './shop';

/**
 * Tages-Challenges und Wochenziele. Sie sind ein Angebot, keine Pflicht: Wer sie verpasst,
 * verliert nichts. Die Auswahl hängt nur vom Datum ab, alle sehen also dieselben Challenges.
 */
export interface DailyCounters {
  answered: number;
  correct: number;
  /** Aktuelle und beste Folge richtiger Antworten am Tag */
  run: number;
  bestRun: number;
  signCorrect: number;
  sessions: number;
  perfectSessions: number;
  exams: number;
  weakAnswered: number;
  minigames: number;
}

export type Metric = keyof Omit<DailyCounters, 'run'>;

export interface ChallengeDef {
  id: string;
  title: string;
  metric: Metric;
  target: number;
  coins: number;
}

export const CHALLENGE_POOL: readonly ChallengeDef[] = [
  { id: 'answer20', title: 'Beantworte 20 Fragen', metric: 'answered', target: 20, coins: 20 },
  { id: 'correct15', title: 'Schaffe 15 richtige Antworten', metric: 'correct', target: 15, coins: 20 },
  { id: 'run5', title: '5 richtige Antworten in Folge', metric: 'bestRun', target: 5, coins: 25 },
  { id: 'run10', title: '10 richtige Antworten in Folge', metric: 'bestRun', target: 10, coins: 40 },
  { id: 'signs5', title: 'Erkenne 5 Verkehrszeichen richtig', metric: 'signCorrect', target: 5, coins: 20 },
  { id: 'perfect1', title: 'Eine Runde ohne Fehler (ab 5 Fragen)', metric: 'perfectSessions', target: 1, coins: 30 },
  { id: 'sessions2', title: 'Schließe 2 Lernrunden ab', metric: 'sessions', target: 2, coins: 20 },
  { id: 'exam1', title: 'Mach eine Prüfungssimulation', metric: 'exams', target: 1, coins: 30 },
  { id: 'weak8', title: 'Übe 8 Fragen aus schwachen Lernzielen', metric: 'weakAnswered', target: 8, coins: 25 },
  { id: 'minigame1', title: 'Spiele ein Mini-Spiel', metric: 'minigames', target: 1, coins: 15 }
];

export const CHALLENGES_PER_DAY = 3;

export function dailyChallenges(day: DayNumber): ChallengeDef[] {
  const picked = shuffle(CHALLENGE_POOL, seededRng(day * 2654435761 + 17));
  // Nie zwei Folge-Challenges am selben Tag
  const out: ChallengeDef[] = [];
  for (const c of picked) {
    if (out.length >= CHALLENGES_PER_DAY) break;
    if (out.some((o) => o.metric === c.metric)) continue;
    out.push(c);
  }
  return out;
}

export const newCounters = (): DailyCounters => ({ answered: 0, correct: 0, run: 0, bestRun: 0, signCorrect: 0, sessions: 0, perfectSessions: 0, exams: 0, weakAnswered: 0, minigames: 0 });

export interface ChallengeState {
  day: DayNumber;
  counters: DailyCounters;
  /** Erledigte Challenge-IDs (inklusive „all“ für den Komplett-Bonus) */
  done: string[];
}

export const newChallengeState = (): ChallengeState => ({ day: -1, counters: newCounters(), done: [] });

/* ───────── Wochenziele ───────── */

export interface WeeklyCounters {
  activeDays: number;
  answered: number;
  examsPassed: number;
}

export interface WeeklyGoalDef {
  id: string;
  title: string;
  metric: keyof WeeklyCounters;
  target: number;
  coins: number;
}

export const WEEKLY_GOALS: readonly WeeklyGoalDef[] = [
  { id: 'days4', title: 'Lerne an 4 Tagen dieser Woche', metric: 'activeDays', target: 4, coins: 75 },
  { id: 'answer120', title: 'Beantworte 120 Fragen', metric: 'answered', target: 120, coins: 75 },
  { id: 'pass1', title: 'Bestehe eine Simulation ohne Hilfen', metric: 'examsPassed', target: 1, coins: 60 }
];

export interface WeeklyState {
  week: number;
  /** Tage dieser Woche mit mindestens einer Antwort */
  days: DayNumber[];
  answered: number;
  examsPassed: number;
  done: string[];
}

export const newWeeklyState = (): WeeklyState => ({ week: -1, days: [], answered: 0, examsPassed: 0, done: [] });

export const weeklyCounters = (w: WeeklyState): WeeklyCounters => ({ activeDays: w.days.length, answered: w.answered, examsPassed: w.examsPassed });

export const rollChallenges = (c: ChallengeState, day: DayNumber): ChallengeState => (c.day === day ? c : { day, counters: newCounters(), done: [] });
export const rollWeekly = (w: WeeklyState, day: DayNumber): WeeklyState => (w.week === weekOf(day) ? w : { ...newWeeklyState(), week: weekOf(day) });

export interface ChallengeView extends ChallengeDef { value: number; done: boolean }
export interface WeeklyView extends WeeklyGoalDef { value: number; done: boolean }

/** Für die Anzeige: heutige Challenges und Wochenziele mit Fortschritt. */
export function challengeOverview(c: ChallengeState, w: WeeklyState, day: DayNumber): { daily: ChallengeView[]; allBonusDone: boolean; weekly: WeeklyView[]; weekDaysLeft: number } {
  const cc = rollChallenges(c, day);
  const ww = rollWeekly(w, day);
  const wc = weeklyCounters(ww);
  return {
    daily: dailyChallenges(day).map((d) => ({ ...d, value: Math.min(d.target, cc.counters[d.metric]), done: cc.done.includes(d.id) })),
    allBonusDone: cc.done.includes('all'),
    weekly: WEEKLY_GOALS.map((g) => ({ ...g, value: Math.min(g.target, wc[g.metric]), done: ww.done.includes(g.id) })),
    weekDaysLeft: 6 - ((day + 3) % 7)
  };
}
