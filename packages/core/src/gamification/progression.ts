import type { DayNumber } from '../time';

/* ───────── Level ───────── */

/** Gesamt-XP, die für ein Level nötig sind: L2 = 100, L3 = 300, L5 = 1.000, L10 = 4.500. */
export const xpForLevel = (level: number): number => 50 * level * (level - 1);

export interface LevelInfo {
  level: number;
  title: string;
  xpIntoLevel: number;
  xpForNext: number;
  progress: number;
}

const TITLES = ['Startklar', 'Lernfahrer', 'Schilderkenner', 'Spurhalter', 'Vorfahrtsprofi', 'Bremswegrechner', 'Autobahnsicher', 'Gefahrenerkenner', 'Prüfungsanwärter', 'Theorie-Ass'];

export function levelInfo(xp: number): LevelInfo {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return {
    level,
    title: TITLES[Math.min(level, TITLES.length) - 1] as string,
    xpIntoLevel: xp - base,
    xpForNext: next - base,
    progress: (xp - base) / (next - base)
  };
}

/* ───────── Streak ───────── */

/**
 * Tägliche Serie. Ein Lerntag zählt schon ab wenigen Fragen (niedrige Hürde).
 * Verpasste Tage werden automatisch mit Streak-Schutz überbrückt, wenn vorhanden.
 */
export interface Streak {
  current: number;
  best: number;
  lastActiveDay: DayNumber | null;
}

export const newStreak = (): Streak => ({ current: 0, best: 0, lastActiveDay: null });

export interface StreakUpdate {
  streak: Streak;
  freezesUsed: number;
  /** true, wenn die Serie heute neu gezählt wurde */
  counted: boolean;
}

export function registerActiveDay(s: Streak, day: DayNumber, freezesAvailable: number): StreakUpdate {
  if (s.lastActiveDay === day) return { streak: s, freezesUsed: 0, counted: false };
  let current = 1, freezesUsed = 0;
  if (s.lastActiveDay !== null) {
    const missed = day - s.lastActiveDay - 1;
    if (missed <= 0) current = s.current + 1;
    else if (missed <= freezesAvailable) { current = s.current + 1; freezesUsed = missed; }
  }
  return { streak: { current, best: Math.max(s.best, current), lastActiveDay: day }, freezesUsed, counted: true };
}

/** Zum Anzeigen: Eine Serie gilt als unterbrochen, wenn gestern nicht gelernt wurde (Schutz noch nicht eingerechnet). */
export function streakAtRisk(s: Streak, today: DayNumber): boolean {
  return s.lastActiveDay !== null && s.lastActiveDay < today - 1 && s.current > 0;
}
