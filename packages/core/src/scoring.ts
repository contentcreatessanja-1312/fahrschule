import type { Answer, Question } from './model';

/**
 * Bewertung nach den bis zur Reform geltenden Regeln der Theorieprüfung Klasse B
 * (Ersterwerb): 30 Fragen, 20 Grundstoff + 10 Zusatzstoff, je 2–5 Fehlerpunkte.
 * Nicht bestanden bei mehr als 10 Fehlerpunkten oder bei zwei falschen 5-Punkte-Fragen.
 */
export const EXAM_RULES = {
  grundstoff: 20,
  zusatz_b: 10,
  maxErrorPoints: 10,
  /** Ab dieser Zahl falscher 5-Punkte-Fragen ist die Prüfung nicht bestanden. */
  failingFivePointErrors: 2
} as const;

/**
 * Liest eine deutsche Zahleneingabe: "1,5", "1.5", "3.500", "3500 kg", " 50 ".
 * Ein Punkt mit genau drei folgenden Ziffern gilt als Tausendertrennzeichen.
 */
export function parseGermanNumber(raw: string): number | null {
  let t = raw.replace(/\s/g, '');
  const m = /^-?[\d.,]+/.exec(t);
  if (!m) return null;
  t = m[0];
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
  t = t.replace(',', '.');
  if ((t.match(/\./g) ?? []).length > 1) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

/** Richtig nur bei exakt der Menge der richtigen Antworten bzw. der exakten Zahl. */
export function isCorrect(q: Question, a: Answer | null | undefined): boolean {
  if (!a) return false;
  if (q.format === 'number') {
    if (a.kind !== 'number') return false;
    const v = parseGermanNumber(a.raw);
    return v !== null && Math.abs(v - q.answer.value) < 1e-9;
  }
  if (a.kind !== 'choice') return false;
  const want = new Set(q.options.filter((o) => o.correct).map((o) => o.id));
  const got = new Set(a.selected);
  if (want.size !== got.size) return false;
  for (const id of got) if (!want.has(id)) return false;
  return true;
}

export interface GradedItem {
  questionId: string;
  correct: boolean;
  points: number;
}

export interface ExamGrade {
  items: GradedItem[];
  errorPoints: number;
  fivePointErrors: number;
  correctCount: number;
  total: number;
  /** Anteil richtiger Fragen, 0–1. */
  scorePct: number;
  passed: boolean;
  failReason: 'too_many_points' | 'two_five_point_errors' | null;
}

export function gradeExam(entries: { question: Question; answer: Answer | null | undefined }[]): ExamGrade {
  const items = entries.map(({ question, answer }) => ({
    questionId: question.id,
    correct: isCorrect(question, answer),
    points: question.points
  }));
  const wrong = items.filter((i) => !i.correct);
  const errorPoints = wrong.reduce((s, i) => s + i.points, 0);
  const fivePointErrors = wrong.filter((i) => i.points === 5).length;
  const failReason =
    errorPoints > EXAM_RULES.maxErrorPoints ? 'too_many_points'
    : fivePointErrors >= EXAM_RULES.failingFivePointErrors ? 'two_five_point_errors'
    : null;
  const correctCount = items.length - wrong.length;
  return {
    items,
    errorPoints,
    fivePointErrors,
    correctCount,
    total: items.length,
    scorePct: items.length ? correctCount / items.length : 0,
    passed: failReason === null,
    failReason
  };
}
