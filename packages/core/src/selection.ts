import { analyze, type ProgressMap } from './analytics';
import { formatOf, type ObjectiveId, type Question, type QuestionBank, type TopicId } from './model';
import { EXAM_RULES } from './scoring';
import { isDue, isMastered, lastWasWrong } from './srs';
import { shuffle, type DayNumber, type Rng } from './time';

export type PracticeMode = 'adaptive' | 'topic' | 'quick' | 'errors' | 'free' | 'unseen';

export interface SelectOptions {
  mode: PracticeMode;
  size: number;
  day: DayNumber;
  rng: Rng;
  topic?: TopicId;
  /** Gezieltes Üben eines Lernziels (Empfehlung aus dem Bereitschafts-Check) */
  objective?: ObjectiveId;
}

/**
 * Priorität einer Frage für das adaptive Training:
 * 1. zuletzt falsch beantwortet  2. fällige Wiederholung  3. neu  4. Rest.
 * Innerhalb der Stufen entscheiden Schwäche des Lernziels und Fehlerpunkte.
 */
function priority(q: Question, progress: ProgressMap, weakness: number, day: DayNumber, rng: Rng): number {
  const p = progress[q.id];
  const jitter = rng() * 60;
  if (lastWasWrong(p)) return 1000 + q.points * 10 + jitter;
  if (isDue(p, day)) return 500 + weakness * 300 + q.points * 10 + jitter;
  if (!p || p.attempts === 0) return 300 + weakness * 200 + q.points * 10 + jitter;
  return (isMastered(p) ? 0 : 150) + weakness * 80 + jitter;
}

/**
 * Wählt gierig nach Priorität, sorgt aber für Abwechslung: Pro Lernziel höchstens ein Viertel
 * der Runde, und eine zweite Frage zum selben Lernziel wird bevorzugt in einem anderen
 * Format gestellt (Text, Bild, Situation, Zahl). So wird eine Schwäche aus mehreren
 * Blickwinkeln geübt statt dieselbe Formulierung auswendig zu lernen.
 */
function pickVaried(scored: { q: Question; s: number }[], size: number): Question[] {
  const perObjectiveLimit = Math.max(2, Math.ceil(size / 4));
  const used = new Map<string, { n: number; formats: Set<string> }>();
  const pool = scored.slice();
  const out: Question[] = [];
  while (out.length < size && pool.length) {
    let best = -1, bestScore = -Infinity;
    for (let i = 0; i < pool.length; i++) {
      const { q, s } = pool[i] as { q: Question; s: number };
      let adj = s;
      for (const o of q.objectives) {
        const u = used.get(o);
        if (!u) continue;
        if (u.n >= perObjectiveLimit) adj -= 10_000;
        adj -= 40 * u.n;
        if (u.formats.has(formatOf(q))) adj -= 60;
      }
      if (adj > bestScore) { bestScore = adj; best = i; }
    }
    const [{ q }] = pool.splice(best, 1) as [{ q: Question; s: number }];
    out.push(q);
    for (const o of q.objectives) {
      const u = used.get(o) ?? { n: 0, formats: new Set<string>() };
      u.n++; u.formats.add(formatOf(q));
      used.set(o, u);
    }
  }
  return out;
}

export function selectQuestions(bank: QuestionBank, progress: ProgressMap, opt: SelectOptions): Question[] {
  const { mode, size, day, rng } = opt;
  const inScope = bank.questions.filter((q) =>
    (!opt.topic || q.topic === opt.topic) && (!opt.objective || q.objectives.includes(opt.objective)));

  switch (mode) {
    case 'free':
      return shuffle(inScope, rng).slice(0, size);
    case 'unseen':
      return shuffle(inScope.filter((q) => !progress[q.id]?.attempts), rng).slice(0, size);
    case 'errors': {
      const errs = inScope.filter((q) => {
        const p = progress[q.id];
        return p && (lastWasWrong(p) || (p.correct < p.attempts && !isMastered(p)));
      });
      return shuffle(errs, rng)
        .sort((a, b) => Number(lastWasWrong(progress[b.id])) - Number(lastWasWrong(progress[a.id])) || b.points - a.points)
        .slice(0, size);
    }
    default: {
      const an = analyze(bank, progress);
      const weak = (q: Question) => Math.max(...q.objectives.map((o) => an.objectives[o]?.weakness ?? 0.6));
      // Schnellquiz: leichter Schwächen-Bias, aber viel Zufall – kurz und abwechslungsreich.
      const scored = inScope.map((q) => ({
        q,
        s: mode === 'quick' ? weak(q) * 100 + rng() * 200 : priority(q, progress, weak(q), day, rng)
      }));
      scored.sort((a, b) => b.s - a.s);
      return shuffle(pickVaried(scored, size), rng);
    }
  }
}

/**
 * Prüfungssimulation: 20 Grundstoff- und 10 Zusatzstoff-Fragen, je Teil anteilig nach
 * Themengröße verteilt. Fragen aus den letzten Simulationen werden nach hinten gestellt,
 * damit Simulationen Wissen prüfen und nicht das Wiedererkennen.
 */
export function buildExam(bank: QuestionBank, rng: Rng, recentlyUsed: ReadonlySet<string> = new Set()): Question[] {
  const pick = (part: 'grundstoff' | 'zusatz_b', n: number): Question[] => {
    const pool = bank.questions.filter((q) => q.part === part);
    if (pool.length < n) throw new Error(`Zu wenige Fragen für ${part}: ${pool.length} < ${n}`);
    const topics = bank.topics.filter((t) => t.part === part).map((t) => t.id);
    const alloc = new Map<string, number>();
    const rest: [number, string][] = [];
    let sum = 0;
    for (const t of topics) {
      const exact = (n * pool.filter((q) => q.topic === t).length) / pool.length;
      alloc.set(t, Math.floor(exact));
      sum += Math.floor(exact);
      rest.push([exact - Math.floor(exact), t]);
    }
    rest.sort((a, b) => b[0] - a[0]);
    for (let i = 0; sum < n; i++, sum++) {
      const t = (rest[i % rest.length] as [number, string])[1];
      alloc.set(t, (alloc.get(t) ?? 0) + 1);
    }
    const out: Question[] = [];
    for (const t of topics) {
      const qs = shuffle(pool.filter((q) => q.topic === t), rng)
        .sort((a, b) => Number(recentlyUsed.has(a.id)) - Number(recentlyUsed.has(b.id)));
      out.push(...qs.slice(0, alloc.get(t) ?? 0));
    }
    return shuffle(out, rng);
  };
  return [...pick('grundstoff', EXAM_RULES.grundstoff), ...pick('zusatz_b', EXAM_RULES.zusatz_b)];
}
