/**
 * Datenmodell der Fragenbank.
 *
 * Grundsätze:
 * - Jede Frage hat eine stabile ID (z. B. "VOR-012"). IDs werden nie wiederverwendet;
 *   inhaltliche Änderungen erhöhen `rev`, damit Lernstände nachvollziehbar bleiben.
 * - Jede Frage ist mindestens einem Lernziel zugeordnet. Die Schwachstellenanalyse
 *   rechnet auf Lernziel-Ebene, nicht nur auf Themen-Ebene.
 * - Alle Fragen sind eigenständig formuliert, nicht aus dem amtlichen Katalog übernommen.
 */

export type TopicId = string;
export type ObjectiveId = string;
export type QuestionId = string;

/** Teil der Prüfung Klasse B: 20 Fragen Grundstoff, 10 Fragen Zusatzstoff. */
export type ExamPart = 'grundstoff' | 'zusatz_b';

/** Fehlerpunkte einer Frage in der Prüfung (amtliches Schema: 2 bis 5). */
export type Points = 2 | 3 | 4 | 5;

export type Difficulty = 1 | 2 | 3;

export type Law = 'StVO' | 'StVG' | 'FeV' | 'StVZO' | 'StGB' | 'FZV' | 'Fachwissen';

/** Quellenhinweis. `Fachwissen` für Fahrphysik, Technik und Verkehrspsychologie ohne Norm. */
export interface SourceRef {
  law: Law;
  ref: string;
}

/**
 * Medien einer Frage.
 * - `sign`: Verkehrszeichen oder Ampel, gerendert aus einem eigenen Zeichensatz (Code wie "z205").
 * - `scene`: Situationsbild. Die App zeichnet daraus eine eigene Illustration;
 *   `description` ist zugleich der Alternativtext für Screenreader.
 */
export type Media =
  | { kind: 'sign'; code: string }
  | { kind: 'scene'; description: string };

export interface ChoiceOption {
  /** Stabile Options-ID innerhalb der Frage ("a" bis "d"). Die Anzeige mischt die Reihenfolge. */
  id: string;
  text: string;
  correct: boolean;
}

interface QuestionBase {
  id: QuestionId;
  rev: number;
  topic: TopicId;
  objectives: ObjectiveId[];
  part: ExamPart;
  points: Points;
  /** Redaktionelle Ersteinschätzung; wird später aus echten Antwortdaten kalibriert. */
  difficulty: Difficulty;
  stem: string;
  media?: Media;
  explanation: string;
  sources: SourceRef[];
}

/** Auswahlfrage: 2–4 Antworten, mindestens eine richtig. Richtig nur bei exakt passender Auswahl. */
export interface ChoiceQuestion extends QuestionBase {
  format: 'choice';
  options: ChoiceOption[];
}

/** Zahlenfrage: exakte Zahl, Einheit wird angezeigt. */
export interface NumberQuestion extends QuestionBase {
  format: 'number';
  answer: { value: number; unit: string };
}

export type Question = ChoiceQuestion | NumberQuestion;

export interface Topic {
  id: TopicId;
  name: string;
  part: ExamPart;
  /** Entsprechendes Sachgebiet des amtlichen Fragenkatalogs. */
  officialArea: string;
  description: string;
}

export interface Objective {
  id: ObjectiveId;
  topic: TopicId;
  title: string;
}

export interface QuestionBank {
  version: string;
  /** Rechtsstand, auf den die Inhalte geprüft sind (ISO-Datum). */
  legalStatus: string;
  topics: Topic[];
  objectives: Objective[];
  questions: Question[];
}

/** Antwort eines Lernenden. */
export type Answer =
  | { kind: 'choice'; selected: string[] }
  | { kind: 'number'; raw: string };

/** Medienformat einer Frage für die Abwechslung in der Wiederholung. */
export type QuestionFormat = 'text' | 'number' | 'sign' | 'scene';

export function formatOf(q: Question): QuestionFormat {
  if (q.format === 'number') return 'number';
  if (q.media?.kind === 'sign') return 'sign';
  if (q.media?.kind === 'scene') return 'scene';
  return 'text';
}
