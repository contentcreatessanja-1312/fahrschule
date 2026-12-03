/**
 * Abzeichen. Jedes prüft einen Momentaufnahme-Zustand; neu erreichte werden einmalig belohnt.
 * Bewusst gemischt: Ausdauer, Können und Entdecken, damit unterschiedliche Lerntypen Erfolge sehen.
 */
export interface AchievementSnapshot {
  totalCorrect: number;
  totalAnswers: number;
  bestStreak: number;
  sessionsCompleted: number;
  examsTaken: number;
  examsPassed: number;
  perfectExams: number;
  passedInRow: number;
  masteredQuestions: number;
  totalQuestions: number;
  masteredSignQuestions: number;
  totalSignQuestions: number;
  topicsMastered: number;
  level: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  coins: number;
  test: (s: AchievementSnapshot) => boolean;
}

export const ACHIEVEMENTS: readonly Achievement[] = [
  { id: 'erste_antwort', name: 'Motor an', description: 'Die erste Frage richtig beantwortet.', coins: 10, test: (s) => s.totalCorrect >= 1 },
  { id: 'hundert_richtig', name: 'Hunderter', description: '100 Fragen richtig beantwortet.', coins: 30, test: (s) => s.totalCorrect >= 100 },
  { id: 'tausend_antworten', name: 'Vielfahrer', description: '1.000 Antworten gegeben.', coins: 80, test: (s) => s.totalAnswers >= 1000 },
  { id: 'serie_7', name: 'Wochenroutine', description: '7 Tage in Folge gelernt.', coins: 40, test: (s) => s.bestStreak >= 7 },
  { id: 'serie_30', name: 'Dauerläufer', description: '30 Tage in Folge gelernt.', coins: 120, test: (s) => s.bestStreak >= 30 },
  { id: 'zehn_runden', name: 'Rundenzähler', description: '10 Lernrunden abgeschlossen.', coins: 25, test: (s) => s.sessionsCompleted >= 10 },
  { id: 'erste_simulation', name: 'Generalprobe', description: 'Die erste Prüfungssimulation abgeschlossen.', coins: 20, test: (s) => s.examsTaken >= 1 },
  { id: 'erste_bestanden', name: 'Bestanden!', description: 'Eine Prüfungssimulation bestanden.', coins: 50, test: (s) => s.examsPassed >= 1 },
  { id: 'fehlerfrei', name: 'Null Fehler', description: 'Eine Simulation ohne Fehlerpunkte.', coins: 100, test: (s) => s.perfectExams >= 1 },
  { id: 'fuenf_in_folge', name: 'Konstant', description: 'Fünf Simulationen in Folge bestanden.', coins: 100, test: (s) => s.passedInRow >= 5 },
  { id: 'schilderprofi', name: 'Schilderprofi', description: 'Alle Fragen mit Verkehrszeichen gefestigt.', coins: 80, test: (s) => s.totalSignQuestions > 0 && s.masteredSignQuestions >= s.totalSignQuestions },
  { id: 'erstes_thema', name: 'Themenmeister', description: 'Ein ganzes Thema gefestigt.', coins: 50, test: (s) => s.topicsMastered >= 1 },
  { id: 'halbzeit', name: 'Halbzeit', description: 'Die Hälfte aller Fragen gefestigt.', coins: 80, test: (s) => s.totalQuestions > 0 && s.masteredQuestions >= s.totalQuestions / 2 },
  { id: 'level_5', name: 'Aufsteiger', description: 'Level 5 erreicht.', coins: 40, test: (s) => s.level >= 5 }
];

export function newlyUnlocked(snapshot: AchievementSnapshot, unlocked: Record<string, number>): Achievement[] {
  return ACHIEVEMENTS.filter((a) => !(a.id in unlocked) && a.test(snapshot));
}
