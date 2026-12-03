import type { DayNumber } from './time';

/**
 * Spaced Repetition nach dem Leitner-Prinzip mit Tagesintervallen.
 *
 * Fach 0: neu · 1: zuletzt falsch (sofort wiederholen) · 2: einmal richtig (morgen)
 * 3: gefestigt (in 3 Tagen) · 4: sicher (7 Tage) · 5: dauerhaft (16 Tage)
 *
 * Aufgestiegen wird nur, wenn die Frage fällig war. Wer eine Frage am selben Tag
 * zehnmal richtig beantwortet, festigt sie dadurch nicht: Wissen muss über Tage halten.
 */
export const BOX_INTERVAL_DAYS = [0, 0, 1, 3, 7, 16] as const;
export const MASTERED_BOX = 3;
export const RECENT_WINDOW = 8;

export interface QuestionProgress {
  attempts: number;
  correct: number;
  box: number;
  due: DayNumber;
  /** Letzte Ergebnisse, älteste zuerst: "1" richtig, "0" falsch. Höchstens RECENT_WINDOW Zeichen. */
  recent: string;
  totalTimeMs: number;
  lastDay: DayNumber;
  /** Tag, an dem diese Frage zuletzt Coins gebracht hat (Schutz gegen Farming). */
  rewardedDay: DayNumber | null;
}

export function newProgress(): QuestionProgress {
  return { attempts: 0, correct: 0, box: 0, due: 0, recent: '', totalTimeMs: 0, lastDay: -1, rewardedDay: null };
}

/** Zeiten über 3 Minuten (App im Hintergrund) verfälschen die Statistik und werden gekappt. */
const MAX_COUNTED_TIME_MS = 180_000;

export function applyAnswer(prev: QuestionProgress | undefined, correct: boolean, day: DayNumber, timeMs: number): QuestionProgress {
  const p = { ...(prev ?? newProgress()) };
  p.attempts += 1;
  p.totalTimeMs += Math.max(0, Math.min(timeMs, MAX_COUNTED_TIME_MS));
  p.recent = (p.recent + (correct ? '1' : '0')).slice(-RECENT_WINDOW);
  p.lastDay = day;
  if (correct) {
    p.correct += 1;
    if (p.box <= 1) p.box = 2;
    else if (p.due <= day) p.box = Math.min(5, p.box + 1);
    p.due = day + (BOX_INTERVAL_DAYS[p.box] ?? 16);
  } else {
    p.box = 1;
    p.due = day;
  }
  return p;
}

export const isMastered = (p: QuestionProgress | undefined): boolean => !!p && p.box >= MASTERED_BOX;
export const isDue = (p: QuestionProgress | undefined, day: DayNumber): boolean => !!p && p.box > 0 && p.due <= day;
export const lastWasWrong = (p: QuestionProgress | undefined): boolean => !!p && p.recent.endsWith('0');
