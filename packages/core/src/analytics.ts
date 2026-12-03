import type { ObjectiveId, Question, QuestionBank, TopicId } from './model';
import { isMastered, type QuestionProgress } from './srs';

export type ProgressMap = Record<string, QuestionProgress>;

/**
 * Kennzahlen je Lernziel bzw. Thema.
 * - errorRate: Fehlerquote der letzten Antworten (gleitendes Fenster je Frage)
 * - avgTimeMs: durchschnittliche Antwortzeit
 * - repetitions: Anzahl aller Antworten
 * - weakness: 0 (sicher) bis 1 (sehr schwach), Grundlage der Priorisierung
 */
export interface UnitStats {
  id: string;
  total: number;
  seen: number;
  mastered: number;
  repetitions: number;
  recentAnswers: number;
  recentWrong: number;
  errorRate: number;
  avgTimeMs: number | null;
  masteredShare: number;
  weakness: number;
}

/** Ungeübte Inhalte gelten als mittel-schwach: Sie sollen drankommen, aber echte Fehler gehen vor. */
const UNSEEN_WEAKNESS = 0.6;

function collect(id: string, questions: Question[], progress: ProgressMap): Omit<UnitStats, 'weakness'> {
  let seen = 0, mastered = 0, repetitions = 0, recentAnswers = 0, recentWrong = 0, time = 0;
  for (const q of questions) {
    const p = progress[q.id];
    if (!p || p.attempts === 0) continue;
    seen++;
    if (isMastered(p)) mastered++;
    repetitions += p.attempts;
    time += p.totalTimeMs;
    recentAnswers += p.recent.length;
    for (const c of p.recent) if (c === '0') recentWrong++;
  }
  return {
    id,
    total: questions.length,
    seen,
    mastered,
    repetitions,
    recentAnswers,
    recentWrong,
    errorRate: recentAnswers ? recentWrong / recentAnswers : 0,
    avgTimeMs: repetitions ? time / repetitions : null,
    masteredShare: questions.length ? mastered / questions.length : 0
  };
}

function median(values: number[]): number | null {
  if (!values.length) return null;
  const s = values.slice().sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? (s[m] as number) : ((s[m - 1] as number) + (s[m] as number)) / 2;
}

function withWeakness(units: Omit<UnitStats, 'weakness'>[]): UnitStats[] {
  const med = median(units.map((u) => u.avgTimeMs).filter((v): v is number => v !== null));
  return units.map((u) => {
    if (u.seen === 0) return { ...u, weakness: UNSEEN_WEAKNESS };
    const slowness = med && u.avgTimeMs ? Math.max(0, Math.min(1, (u.avgTimeMs - med) / med)) : 0;
    const coverageGap = 1 - u.seen / u.total;
    const weakness = 0.5 * u.errorRate + 0.3 * (1 - u.masteredShare) + 0.1 * slowness + 0.1 * coverageGap;
    return { ...u, weakness: Math.min(1, weakness) };
  });
}

export interface Analysis {
  objectives: Record<ObjectiveId, UnitStats>;
  topics: Record<TopicId, UnitStats>;
  /** Lernziele, schwächste zuerst; nur bereits geübte. */
  weakestObjectives: UnitStats[];
  overall: UnitStats;
}

export function analyze(bank: QuestionBank, progress: ProgressMap): Analysis {
  const byObjective = new Map<ObjectiveId, Question[]>();
  const byTopic = new Map<TopicId, Question[]>();
  for (const o of bank.objectives) byObjective.set(o.id, []);
  for (const t of bank.topics) byTopic.set(t.id, []);
  for (const q of bank.questions) {
    for (const o of q.objectives) byObjective.get(o)?.push(q);
    byTopic.get(q.topic)?.push(q);
  }
  const objectives = withWeakness([...byObjective].map(([id, qs]) => collect(id, qs, progress)));
  const topics = withWeakness([...byTopic].map(([id, qs]) => collect(id, qs, progress)));
  const [overall] = withWeakness([collect('gesamt', bank.questions, progress)]);
  return {
    objectives: Object.fromEntries(objectives.map((u) => [u.id, u])),
    topics: Object.fromEntries(topics.map((u) => [u.id, u])),
    weakestObjectives: objectives.filter((u) => u.seen > 0).sort((a, b) => b.weakness - a.weakness),
    overall: overall as UnitStats
  };
}
