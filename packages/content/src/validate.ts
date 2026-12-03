import { EXAM_RULES, type QuestionBank } from '@fahrschule/core';

export interface BankIssue {
  questionId: string | null;
  message: string;
}

export const MAX_ALL_CORRECT_SHARE = 0.1;

const LAWS = new Set(['StVO', 'StVG', 'FeV', 'StVZO', 'StGB', 'FZV', 'Fachwissen']);

/**
 * Redaktionelle Qualitätsprüfung der Fragenbank. Läuft in den Tests und vor jeder
 * Auslieferung neuer Inhalte. Eine leere Liste bedeutet: Bank ist konsistent.
 */
export function validateBank(bank: QuestionBank): BankIssue[] {
  const issues: BankIssue[] = [];
  const add = (questionId: string | null, message: string) => issues.push({ questionId, message });
  const topicIds = new Set(bank.topics.map((t) => t.id));
  const objectives = new Map(bank.objectives.map((o) => [o.id, o]));
  const ids = new Set<string>();
  const stems = new Map<string, string>();
  const objectiveUse = new Map<string, number>();
  let allCorrect = 0;

  for (const o of bank.objectives) if (!topicIds.has(o.topic)) add(null, `Lernziel ${o.id}: unbekanntes Thema ${o.topic}`);

  for (const q of bank.questions) {
    if (ids.has(q.id)) add(q.id, 'ID doppelt');
    ids.add(q.id);
    const topic = bank.topics.find((t) => t.id === q.topic);
    if (!topic) add(q.id, `unbekanntes Thema ${q.topic}`);
    else if (topic.part !== q.part) add(q.id, `Prüfungsteil ${q.part} passt nicht zum Thema (${topic.part})`);
    if (![2, 3, 4, 5].includes(q.points)) add(q.id, `ungültige Punktzahl ${q.points}`);
    if (!q.stem.trim()) add(q.id, 'Fragetext fehlt');
    if (q.explanation.trim().length < 20) add(q.id, 'Erklärung fehlt oder ist zu kurz');
    // Zeichenfragen teilen bewusst den Fragetext („Was bedeutet dieses Zeichen?“); das Medium unterscheidet sie.
    const norm = `${q.stem.trim().toLowerCase()}|${q.media ? JSON.stringify(q.media) : ''}`;
    if (stems.has(norm)) add(q.id, `gleicher Fragetext wie ${stems.get(norm)}`);
    stems.set(norm, q.id);

    if (!q.objectives.length) add(q.id, 'kein Lernziel');
    for (const oid of q.objectives) {
      const o = objectives.get(oid);
      if (!o) add(q.id, `unbekanntes Lernziel ${oid}`);
      else if (o.topic !== q.topic) add(q.id, `Lernziel ${oid} gehört zu einem anderen Thema`);
      objectiveUse.set(oid, (objectiveUse.get(oid) ?? 0) + 1);
    }

    if (!q.sources.length) add(q.id, 'keine Quelle');
    for (const s of q.sources) {
      if (!LAWS.has(s.law)) add(q.id, `unbekannte Rechtsquelle ${s.law}`);
      if (!s.ref.trim()) add(q.id, 'leere Quellenangabe');
    }

    if (q.media?.kind === 'scene' && q.media.description.trim().length < 30) add(q.id, 'Situationsbeschreibung zu kurz (dient auch als Alternativtext)');

    if (q.format === 'choice') {
      if (q.options.length < 2 || q.options.length > 4) add(q.id, `${q.options.length} Antworten (erlaubt: 2–4)`);
      if (!q.options.some((o) => o.correct)) add(q.id, 'keine richtige Antwort');
      if (q.options.every((o) => o.correct)) allCorrect++;
      const oids = q.options.map((o) => o.id);
      if (new Set(oids).size !== oids.length) add(q.id, 'Options-IDs doppelt');
      const texts = q.options.map((o) => o.text.trim().toLowerCase());
      if (new Set(texts).size !== texts.length) add(q.id, 'Antworttexte doppelt');
      if (q.options.some((o) => !o.text.trim())) add(q.id, 'leere Antwort');
    } else {
      if (!Number.isFinite(q.answer.value)) add(q.id, 'Zahlenantwort ungültig');
      if (!q.answer.unit.trim()) add(q.id, 'Einheit fehlt');
    }
  }

  // „Alle Antworten richtig“ kommt auch in der echten Prüfung vor und muss geübt werden,
  // darf aber nicht so häufig sein, dass „alles ankreuzen“ zur Strategie wird.
  const choice = bank.questions.filter((q) => q.format === 'choice').length;
  if (choice && allCorrect / choice > MAX_ALL_CORRECT_SHARE) add(null, `zu viele Fragen mit nur richtigen Antworten (${allCorrect} von ${choice})`);
  for (const o of bank.objectives) if (!objectiveUse.has(o.id)) add(null, `Lernziel ${o.id} hat keine Fragen`);
  const g = bank.questions.filter((q) => q.part === 'grundstoff').length;
  const z = bank.questions.filter((q) => q.part === 'zusatz_b').length;
  if (g < EXAM_RULES.grundstoff * 3) add(null, `zu wenige Grundstoff-Fragen für abwechslungsreiche Simulationen (${g})`);
  if (z < EXAM_RULES.zusatz_b * 3) add(null, `zu wenige Zusatzstoff-Fragen für abwechslungsreiche Simulationen (${z})`);
  return issues;
}
