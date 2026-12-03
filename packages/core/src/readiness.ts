import { analyze, type UnitStats } from './analytics';
import type { ExamRecord, LearnerState } from './engine';
import type { QuestionBank } from './model';
import { dayNumberFromIso, type DayNumber } from './time';

/**
 * Bereitschafts-Check: Wann gibt die App „grünes Licht“?
 *
 * Bewusst streng, denn ein falsches grünes Licht kostet echte Prüfungsgebühren und Motivation.
 * Alle Schwellen sind konfigurierbar, damit sie mit echten Bestehensdaten kalibriert werden können.
 */
export interface ReadinessConfig {
  /** So viele der letzten Simulationen werden betrachtet … */
  examsConsidered: number;
  /** … und alle müssen bestanden sein mit mindestens diesem Anteil richtiger Antworten. */
  minExamScore: number;
  /** Kein Lernziel darf eine höhere Fehlerquote haben … */
  maxObjectiveErrorRate: number;
  /** … sofern es mindestens so viele aktuelle Antworten hat (sonst gilt es als zu wenig geübt). */
  minAnswersPerObjective: number;
  /** Anteil der Fragenbank, der mindestens einmal beantwortet sein muss */
  minCoverage: number;
  /** Anteil der Fragenbank, der gefestigt sein muss */
  minMastered: number;
  /** Letzte bestandene Simulation höchstens so viele Tage alt */
  maxDaysSinceExam: number;
  /** Der amtliche Fragenkatalog muss zusätzlich geübt sein (eigene Fragen ersetzen ihn nicht). */
  requireOfficialCatalog: boolean;
}

export const DEFAULT_READINESS: ReadinessConfig = {
  examsConsidered: 5,
  minExamScore: 0.9,
  maxObjectiveErrorRate: 0.15,
  minAnswersPerObjective: 3,
  minCoverage: 0.95,
  minMastered: 0.7,
  maxDaysSinceExam: 3,
  requireOfficialCatalog: true
};

export type CriterionId = 'simulations' | 'weak_spots' | 'coverage' | 'mastery' | 'fresh' | 'official_catalog';

export interface Criterion {
  id: CriterionId;
  label: string;
  met: boolean;
  /** 0–1, für Fortschrittsbalken */
  progress: number;
  detail: string;
}

export type ReadinessStatus = 'ready' | 'almost' | 'not_ready';

export interface Recommendation {
  text: string;
  /** Vorschlag für den Startknopf im Dashboard */
  action: { mode: 'exam' } | { mode: 'adaptive' } | { mode: 'unseen' } | { mode: 'objective'; objective: string } | { mode: 'official_catalog' };
}

export interface Readiness {
  status: ReadinessStatus;
  /**
   * Gesamtbereitschaft 0–1 für Anzeigen (Mittelwert der Kriterien). Erreicht 1 nur bei
   * Status `ready`; die Entscheidung trifft immer `status`, nicht diese Zahl.
   */
  score: number;
  criteria: Criterion[];
  recommendations: Recommendation[];
  /** Tage bis zum Prüfungstermin, falls bekannt */
  daysUntilExam: number | null;
  /** Empfohlene neue Fragen pro Tag, um bis zum Termin alles zu schaffen */
  suggestedDailyNew: number | null;
}

const pct = (x: number) => `${Math.round(x * 100)}\u00a0%`;

export function assessReadiness(state: LearnerState, bank: QuestionBank, today: DayNumber, cfg: ReadinessConfig = DEFAULT_READINESS): Readiness {
  const a = analyze(bank, state.progress);
  const nameOf = new Map(bank.objectives.map((o) => [o.id, o.title]));
  const recs: Recommendation[] = [];
  const criteria: Criterion[] = [];

  // 1. Simulationen
  const last = state.exams.filter((e) => e.endReason !== 'aborted' && !e.assisted).slice(-cfg.examsConsidered);
  const good = last.filter((e) => e.passed && e.scorePct >= cfg.minExamScore).length;
  const simsMet = last.length >= cfg.examsConsidered && good === cfg.examsConsidered;
  criteria.push({
    id: 'simulations',
    label: `Die letzten ${cfg.examsConsidered} Simulationen bestanden, jeweils mindestens ${pct(cfg.minExamScore)} richtig`,
    met: simsMet,
    progress: good / cfg.examsConsidered,
    detail: last.length ? `${good} von ${cfg.examsConsidered} erfüllt` : 'Noch keine Simulation'
  });

  // 2. Schwachstellen
  const objectives = bank.objectives.map((o) => a.objectives[o.id]).filter((u): u is UnitStats => !!u && u.total > 0);
  const weak = objectives.filter((u) => u.recentAnswers >= cfg.minAnswersPerObjective && u.errorRate > cfg.maxObjectiveErrorRate);
  const underPracticed = objectives.filter((u) => u.recentAnswers < cfg.minAnswersPerObjective);
  const okObjectives = objectives.length - weak.length - underPracticed.length;
  criteria.push({
    id: 'weak_spots',
    label: `Jedes Lernziel geübt, Fehlerquote höchstens ${pct(cfg.maxObjectiveErrorRate)}`,
    met: weak.length === 0 && underPracticed.length === 0,
    progress: objectives.length ? okObjectives / objectives.length : 0,
    detail: weak.length || underPracticed.length
      ? `${weak.length} mit zu vielen Fehlern, ${underPracticed.length} noch zu wenig geübt`
      : 'Keine Schwachstellen'
  });

  // 3. Abdeckung und 4. Festigung
  const coverage = a.overall.total ? a.overall.seen / a.overall.total : 0;
  criteria.push({ id: 'coverage', label: `Mindestens ${pct(cfg.minCoverage)} aller Fragen bearbeitet`, met: coverage >= cfg.minCoverage, progress: Math.min(1, coverage / cfg.minCoverage), detail: `${pct(coverage)} bearbeitet` });
  const mastered = a.overall.masteredShare;
  criteria.push({ id: 'mastery', label: `Mindestens ${pct(cfg.minMastered)} aller Fragen gefestigt`, met: mastered >= cfg.minMastered, progress: Math.min(1, mastered / cfg.minMastered), detail: `${pct(mastered)} gefestigt` });

  // 5. Aktualität
  const lastPassed = [...state.exams].reverse().find((e) => e.passed && !e.assisted);
  const age = lastPassed ? today - lastPassed.day : null;
  criteria.push({
    id: 'fresh',
    label: `Letzte bestandene Simulation höchstens ${cfg.maxDaysSinceExam} Tage alt`,
    met: age !== null && age <= cfg.maxDaysSinceExam,
    progress: age === null ? 0 : age <= cfg.maxDaysSinceExam ? 1 : 0.5,
    detail: age === null ? 'Noch keine bestanden' : age === 0 ? 'Heute' : `Vor ${age} Tag${age === 1 ? '' : 'en'}`
  });

  // 6. Amtlicher Katalog
  if (cfg.requireOfficialCatalog) {
    const met = state.officialCatalogAttestedDay !== null;
    criteria.push({ id: 'official_catalog', label: 'Amtlichen Fragenkatalog zusätzlich geübt', met, progress: met ? 1 : 0, detail: met ? 'Bestätigt' : 'Noch nicht bestätigt' });
  }

  // Empfehlungen, wichtigste zuerst
  for (const u of weak.sort((x, y) => y.errorRate - x.errorRate).slice(0, 3)) {
    recs.push({ text: `Übe „${nameOf.get(u.id) ?? u.id}“: zuletzt ${pct(u.errorRate)} Fehler.`, action: { mode: 'objective', objective: u.id } });
  }
  if (coverage < cfg.minCoverage) {
    recs.push({ text: `Noch ${a.overall.total - a.overall.seen} Fragen hast du nie gesehen. Starte mit neuen Fragen.`, action: { mode: 'unseen' } });
  } else if (underPracticed.length) {
    const names = underPracticed.slice(0, 2).map((u) => `„${nameOf.get(u.id) ?? u.id}“`).join(' und ');
    recs.push({ text: `Zu wenige Antworten bei ${names}${underPracticed.length > 2 ? ' und weiteren' : ''}.`, action: { mode: 'objective', objective: (underPracticed[0] as UnitStats).id } });
  }
  if (mastered < cfg.minMastered) recs.push({ text: 'Wiederhole fällige Fragen, damit sie über mehrere Tage sitzen.', action: { mode: 'adaptive' } });
  if (!simsMet) {
    const failed = last.filter((e) => !e.passed);
    recs.push({
      text: failed.length
        ? `Mach weitere Simulationen. Zuletzt ${failed.length} von ${last.length} nicht bestanden.`
        : `Mach ${cfg.examsConsidered - good} weitere Simulation${cfg.examsConsidered - good === 1 ? '' : 'en'} unter Prüfungsbedingungen.`,
      action: { mode: 'exam' }
    });
  } else if (!criteria.find((c) => c.id === 'fresh')?.met) {
    recs.push({ text: 'Mach kurz vor dem Termin noch eine Simulation, um den Stand zu bestätigen.', action: { mode: 'exam' } });
  }
  if (cfg.requireOfficialCatalog && state.officialCatalogAttestedDay === null) {
    recs.push({ text: 'Übe zusätzlich mit dem amtlichen Fragenkatalog (z. B. in deiner Fahrschule) und bestätige es hier.', action: { mode: 'official_catalog' } });
  }

  const metCount = criteria.filter((c) => c.met).length;
  const status: ReadinessStatus = metCount === criteria.length ? 'ready' : metCount >= criteria.length - 2 && good >= Math.ceil(cfg.examsConsidered / 2) ? 'almost' : 'not_ready';

  let daysUntilExam: number | null = null;
  let suggestedDailyNew: number | null = null;
  if (state.profile.examDate) {
    try {
      daysUntilExam = dayNumberFromIso(state.profile.examDate) - today;
      const unseen = a.overall.total - a.overall.seen;
      // Zwei Tage Puffer vor dem Termin für Simulationen und Wiederholung.
      if (daysUntilExam > 0) suggestedDailyNew = Math.ceil(unseen / Math.max(1, daysUntilExam - 2));
    } catch { /* ungültiges Datum: ignorieren */ }
  }

  const mean = criteria.reduce((sum, c) => sum + c.progress, 0) / criteria.length;
  const score = status === 'ready' ? 1 : Math.min(0.99, mean);
  return { status, score, criteria, recommendations: recs, daysUntilExam, suggestedDailyNew };
}

/** Vergleich einer Simulation mit früheren Versuchen. */
export interface ExamComparison {
  attempt: number;
  errorPoints: number;
  /** Differenz zur vorigen Simulation (negativ = besser) */
  vsPrevious: number | null;
  /** Differenz zum Schnitt der bis zu fünf vorigen */
  vsAverage: number | null;
  personalBest: boolean;
  passRate: number;
}

export function compareExam(history: ExamRecord[], index = history.length - 1): ExamComparison | null {
  const cur = history[index];
  if (!cur) return null;
  const before = history.slice(0, index);
  const prev = before[before.length - 1];
  const window = before.slice(-5);
  const avg = window.length ? window.reduce((s, e) => s + e.errorPoints, 0) / window.length : null;
  const upto = history.slice(0, index + 1);
  return {
    attempt: index + 1,
    errorPoints: cur.errorPoints,
    vsPrevious: prev ? cur.errorPoints - prev.errorPoints : null,
    vsAverage: avg === null ? null : Math.round((cur.errorPoints - avg) * 10) / 10,
    personalBest: before.every((e) => cur.errorPoints < e.errorPoints) && before.length > 0,
    passRate: upto.filter((e) => e.passed).length / upto.length
  };
}
