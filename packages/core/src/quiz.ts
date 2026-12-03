import type { Answer, Question, QuestionId } from './model';
import { isCorrect } from './scoring';
import { shuffle, type Rng } from './time';

/**
 * Quiz-Sitzung als reine Zustandsmaschine: Jede Funktion gibt eine neue Sitzung zurück.
 * Die UI hält nur diesen Zustand; das Speichern des Lernstands übernimmt engine.ts.
 */
export type SessionKind = 'adaptive' | 'topic' | 'quick' | 'errors' | 'free' | 'unseen' | 'exam' | 'survival';

export interface SessionConfig {
  kind: SessionKind;
  /** immediate: Auflösung nach jeder Frage · end: erst nach Abgabe (Prüfung) */
  feedback: 'immediate' | 'end';
  /** Falsch beantwortete Fragen kommen in derselben Runde einmal wieder. */
  requeueWrong: boolean;
  lives: number | null;
  timeLimitSec: number | null;
  allowJokers: boolean;
}

/**
 * Zeitlimit der Simulation: Übungsvorgabe von 45 Minuten für 30 Fragen.
 * Vor Veröffentlichung mit der aktuellen Prüfungspraxis von TÜV/DEKRA abgleichen (docs/ARCHITEKTUR.md, offene Punkte).
 */
export const EXAM_TIME_LIMIT_SEC = 45 * 60;

const practice = (kind: SessionKind, extra: Partial<SessionConfig> = {}): SessionConfig =>
  ({ kind, feedback: 'immediate', requeueWrong: true, lives: null, timeLimitSec: null, allowJokers: true, ...extra });

export const SESSION_PRESETS: Record<SessionKind, SessionConfig> = {
  adaptive: practice('adaptive'),
  topic: practice('topic'),
  quick: practice('quick', { requeueWrong: false }),
  errors: practice('errors'),
  free: practice('free'),
  unseen: practice('unseen'),
  survival: practice('survival', { requeueWrong: false, lives: 3 }),
  exam: { kind: 'exam', feedback: 'end', requeueWrong: false, lives: null, timeLimitSec: EXAM_TIME_LIMIT_SEC, allowJokers: false }
};

export interface Entry {
  questionId: QuestionId;
  /** Anzeigereihenfolge der Options-IDs (bei Zahlenfragen leer). */
  optionOrder: string[];
  answer: Answer | null;
  /** In Übungsmodi nach dem Prüfen gesetzt, in der Prüfung erst bei der Auswertung. */
  correct: boolean | null;
  timeMs: number;
  /** Durch 50:50-Joker ausgeblendete Options-IDs */
  hidden: string[];
  isRepeat: boolean;
  /** Power-Ups, die bei dieser Frage eingesetzt wurden */
  tipUsed?: boolean;
  secondChanceUsed?: boolean;
}

export type EndReason = 'completed' | 'out_of_lives' | 'time_up' | 'aborted';

export interface QuizSession {
  config: SessionConfig;
  entries: Entry[];
  index: number;
  startedAt: number;
  shownAt: number;
  livesLeft: number | null;
  finishedAt: number | null;
  endReason: EndReason | null;
}

const makeEntry = (q: Question, rng: Rng, isRepeat = false): Entry => ({
  questionId: q.id,
  optionOrder: q.format === 'choice' ? shuffle(q.options.map((o) => o.id), rng) : [],
  answer: null,
  correct: null,
  timeMs: 0,
  hidden: [],
  isRepeat
});

export function createSession(questions: Question[], config: SessionConfig, rng: Rng, now: number): QuizSession {
  if (!questions.length) throw new Error('Eine Sitzung braucht mindestens eine Frage.');
  return {
    config,
    entries: questions.map((q) => makeEntry(q, rng)),
    index: 0,
    startedAt: now,
    shownAt: now,
    livesLeft: config.lives,
    finishedAt: null,
    endReason: null
  };
}

export const currentEntry = (s: QuizSession): Entry => s.entries[s.index] as Entry;

const replaceEntry = (s: QuizSession, i: number, e: Entry): Entry[] => s.entries.map((x, k) => (k === i ? e : x));

/** Übungsmodus: Antwort prüfen und festschreiben. */
export function submitAnswer(s: QuizSession, q: Question, answer: Answer, now: number, rng: Rng): { session: QuizSession; correct: boolean } {
  if (s.finishedAt !== null) throw new Error('Sitzung ist beendet.');
  if (s.config.feedback !== 'immediate') throw new Error('In der Prüfung setAnswer verwenden.');
  const e = currentEntry(s);
  if (e.questionId !== q.id) throw new Error('Frage passt nicht zur aktuellen Position.');
  if (e.correct !== null) throw new Error('Frage wurde bereits beantwortet.');
  const correct = isCorrect(q, answer);
  let entries = replaceEntry(s, s.index, { ...e, answer, correct, timeMs: now - s.shownAt });
  if (!correct && s.config.requeueWrong && !e.isRepeat) {
    const at = Math.min(s.index + 4, entries.length);
    entries = [...entries.slice(0, at), makeEntry(q, rng, true), ...entries.slice(at)];
  }
  let livesLeft = s.livesLeft;
  if (!correct && livesLeft !== null) livesLeft = Math.max(0, livesLeft - 1);
  const next: QuizSession = { ...s, entries, livesLeft };
  return { session: livesLeft === 0 ? end(next, now, 'out_of_lives') : next, correct };
}

/** Prüfungsmodus: Antwort setzen oder ändern, ohne Auflösung. `null` löscht die Antwort. */
export function setAnswer(s: QuizSession, index: number, answer: Answer | null, now: number): QuizSession {
  const e = s.entries[index];
  if (!e || s.finishedAt !== null) return s;
  const spent = index === s.index ? now - s.shownAt : 0;
  return { ...s, entries: replaceEntry(s, index, { ...e, answer, timeMs: e.timeMs + spent }), shownAt: index === s.index ? now : s.shownAt };
}

/** Springt zu einer Position (Prüfung: freie Navigation; Übung: nur vorwärts über next). */
export function goTo(s: QuizSession, index: number, now: number): QuizSession {
  if (index < 0 || index >= s.entries.length || s.finishedAt !== null) return s;
  const cur = currentEntry(s);
  const entries = s.config.feedback === 'end' ? replaceEntry(s, s.index, { ...cur, timeMs: cur.timeMs + (now - s.shownAt) }) : s.entries;
  return { ...s, entries, index, shownAt: now };
}

export function next(s: QuizSession, now: number): QuizSession {
  if (s.index + 1 >= s.entries.length) return end(s, now, 'completed');
  return { ...goTo(s, s.index + 1, now) };
}

export function remainingSec(s: QuizSession, now: number): number | null {
  if (s.config.timeLimitSec === null) return null;
  return Math.max(0, s.config.timeLimitSec - Math.floor((now - s.startedAt) / 1000));
}

export function end(s: QuizSession, now: number, reason: EndReason): QuizSession {
  return s.finishedAt !== null ? s : { ...s, finishedAt: now, endReason: reason };
}

/** Prüft das Zeitlimit; bei Ablauf wird die Sitzung beendet (die UI wertet dann sofort aus). */
export function checkTime(s: QuizSession, now: number): QuizSession {
  const r = remainingSec(s, now);
  return r === 0 ? end(s, now, 'time_up') : s;
}

/**
 * 50:50-Joker: blendet die Hälfte der falschen Antworten aus (aufgerundet), lässt aber immer
 * mindestens eine falsche stehen. Bei nur einer falschen Antwort ist der Joker nicht einsetzbar,
 * sonst wäre die Lösung verraten. Nicht in der Prüfung.
 */
export function applyFiftyFifty(s: QuizSession, q: Question, rng: Rng): QuizSession | null {
  const e = currentEntry(s);
  if (!s.config.allowJokers || q.format !== 'choice' || e.questionId !== q.id || e.correct !== null || e.hidden.length) return null;
  const wrong = q.options.filter((o) => !o.correct).map((o) => o.id);
  if (wrong.length < 2) return null;
  const hide = shuffle(wrong, rng).slice(0, Math.min(Math.ceil(wrong.length / 2), wrong.length - 1));
  return { ...s, entries: replaceEntry(s, s.index, { ...e, hidden: hide }) };
}

export function addLife(s: QuizSession): QuizSession | null {
  if (s.livesLeft === null || s.finishedAt !== null) return null;
  return { ...s, livesLeft: s.livesLeft + 1 };
}

/**
 * Weiterspielen nach dem letzten verlorenen Leben (Extra-Leben aus dem Shop):
 * Die Sitzung läuft mit einem Leben an der nächsten Frage weiter.
 */
export function revive(s: QuizSession, now: number): QuizSession | null {
  if (s.endReason !== 'out_of_lives') return null;
  const alive: QuizSession = { ...s, finishedAt: null, endReason: null, livesLeft: 1 };
  return next(alive, now);
}

/**
 * Tipp (Power-Up): blendet eine falsche Antwort aus und lässt mindestens eine falsche stehen.
 * Zusammen mit dem 50:50-Joker nutzbar, aber nur einmal pro Frage.
 */
export function applyTip(s: QuizSession, q: Question, rng: Rng): QuizSession | null {
  const e = currentEntry(s);
  if (!s.config.allowJokers || e.questionId !== q.id || e.correct !== null || e.tipUsed) return null;
  if (q.format !== 'choice') return { ...s, entries: replaceEntry(s, s.index, { ...e, tipUsed: true }) };
  const wrong = q.options.filter((o) => !o.correct && !e.hidden.includes(o.id)).map((o) => o.id);
  if (wrong.length < 2) return null;
  const hide = shuffle(wrong, rng)[0] as string;
  return { ...s, entries: replaceEntry(s, s.index, { ...e, hidden: [...e.hidden, hide], tipUsed: true }) };
}

/** Frage überspringen (Power-Up): Die aktuelle Frage wandert ans Ende der Runde. */
export function skipQuestion(s: QuizSession, now: number): QuizSession | null {
  const e = currentEntry(s);
  if (!s.config.allowJokers || s.finishedAt !== null || e.correct !== null || s.index + 1 >= s.entries.length) return null;
  const entries = [...s.entries.slice(0, s.index), ...s.entries.slice(s.index + 1), { ...e, hidden: [], tipUsed: false }];
  return { ...s, entries, shownAt: now };
}

/**
 * Zweite Chance (Power-Up): Nach einer falschen Antwort darf noch einmal geantwortet werden.
 * Ein verlorenes Leben kommt zurück, die eingeplante Wiederholung entfällt. Die falsche
 * Antwort bleibt im Lernstand gespeichert (das erledigt engine.recordAnswer).
 */
export function secondChance(s: QuizSession, now: number): QuizSession | null {
  const e = currentEntry(s);
  if (!s.config.allowJokers || e.correct !== false || e.secondChanceUsed) return null;
  if (s.finishedAt !== null && s.endReason !== 'out_of_lives') return null;
  let entries = replaceEntry(s, s.index, { ...e, answer: null, correct: null, secondChanceUsed: true });
  // Die bei der falschen Antwort eingeplante Wiederholung wieder entfernen
  const dup = entries.findIndex((x, k) => k > s.index && x.isRepeat && x.questionId === e.questionId && x.correct === null);
  if (dup >= 0 && !e.isRepeat) entries = entries.filter((_, k) => k !== dup);
  return {
    ...s,
    entries,
    livesLeft: s.livesLeft === null ? null : s.livesLeft + 1,
    finishedAt: null,
    endReason: null,
    shownAt: now
  };
}

/** Zeitbonus (Power-Up) für zeitgebundene Runden und die Simulation. */
export function addTime(s: QuizSession, seconds: number): QuizSession | null {
  if (s.config.timeLimitSec === null || s.finishedAt !== null) return null;
  return { ...s, config: { ...s.config, timeLimitSec: s.config.timeLimitSec + seconds } };
}

export interface SessionSummary {
  answered: number;
  correct: number;
  wrongQuestionIds: QuestionId[];
  durationSec: number;
  endReason: EndReason | null;
}

export function summarize(s: QuizSession): SessionSummary {
  const done = s.entries.filter((e) => e.correct !== null);
  return {
    answered: done.length,
    correct: done.filter((e) => e.correct).length,
    wrongQuestionIds: [...new Set(done.filter((e) => !e.correct).map((e) => e.questionId))],
    durationSec: Math.round(((s.finishedAt ?? s.shownAt) - s.startedAt) / 1000),
    endReason: s.endReason
  };
}
