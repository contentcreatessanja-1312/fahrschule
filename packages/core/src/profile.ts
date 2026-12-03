/**
 * Onboarding: Ziel und Lernstil. Die Antworten steuern Rundengröße, Tagesziel und wie
 * laut die App feiert. Es werden keine sensiblen Daten erhoben; alles bleibt auf dem Gerät.
 */
export type DailyGoal = 10 | 20 | 30 | 50;

export interface Profile {
  /** Vorname für die Begrüßung, optional und nur auf dem Gerät gespeichert */
  name: string;
  /** ISO-Datum des Prüfungstermins, falls bekannt */
  examDate: string | null;
  dailyGoal: DailyGoal;
  /** kurz: viele kleine Einheiten · lang: wenige längere Einheiten */
  rhythm: 'kurz' | 'lang';
  /** Was motiviert am meisten? */
  motivation: 'sammeln' | 'vergleichen' | 'ruhe';
  experience: 'neu' | 'grundlagen' | 'wiederholung';
  /** Bestenliste nur nach ausdrücklicher Zustimmung (DSGVO Art. 6 Abs. 1 lit. a) */
  leaderboardOptIn: boolean;
}

export interface OnboardingQuestion<K extends keyof Profile = keyof Profile> {
  key: K;
  question: string;
  options: { value: Profile[K]; label: string; hint?: string }[];
}

export const ONBOARDING: OnboardingQuestion[] = [
  { key: 'experience', question: 'Wo stehst du gerade?', options: [
    { value: 'neu', label: 'Ich fange gerade an' },
    { value: 'grundlagen', label: 'Ich kenne die Grundlagen' },
    { value: 'wiederholung', label: 'Ich wiederhole vor der Prüfung' }] },
  { key: 'rhythm', question: 'Wie lernst du am liebsten?', options: [
    { value: 'kurz', label: 'Oft und kurz', hint: 'Runden mit 10 Fragen, gut für Bus und Pause' },
    { value: 'lang', label: 'Seltener, dafür länger', hint: 'Runden mit 25 Fragen' }] },
  { key: 'motivation', question: 'Was motiviert dich am meisten?', options: [
    { value: 'sammeln', label: 'Abzeichen und Coins sammeln' },
    { value: 'vergleichen', label: 'Mich mit anderen vergleichen' },
    { value: 'ruhe', label: 'Ruhig und ohne Trubel lernen' }] },
  { key: 'dailyGoal', question: 'Wie viele Fragen pro Tag passen in deinen Alltag?', options: [
    { value: 10, label: '10 – locker' }, { value: 20, label: '20 – normal' },
    { value: 30, label: '30 – ehrgeizig' }, { value: 50, label: '50 – Endspurt' }] }
];

export const DEFAULT_PROFILE: Profile = {
  name: '', examDate: null, dailyGoal: 20, rhythm: 'kurz', motivation: 'sammeln', experience: 'neu', leaderboardOptIn: false
};

/** Mindestzahl an Antworten, damit ein Tag für die Serie zählt – bewusst niedrig. */
export const STREAK_MIN_ANSWERS = 5;

export interface LearningSettings {
  sessionSize: number;
  dailyGoal: DailyGoal;
  celebration: 'dezent' | 'normal' | 'gross';
  showLeaderboard: boolean;
  /** Startmodus, den das Dashboard zuerst vorschlägt */
  firstMode: 'unseen' | 'adaptive' | 'exam';
}

export function deriveSettings(p: Profile): LearningSettings {
  return {
    sessionSize: p.rhythm === 'kurz' ? 10 : 25,
    dailyGoal: p.dailyGoal,
    celebration: p.motivation === 'ruhe' ? 'dezent' : p.motivation === 'sammeln' ? 'gross' : 'normal',
    showLeaderboard: p.motivation === 'vergleichen' && p.leaderboardOptIn,
    firstMode: p.experience === 'neu' ? 'unseen' : p.experience === 'grundlagen' ? 'adaptive' : 'exam'
  };
}
