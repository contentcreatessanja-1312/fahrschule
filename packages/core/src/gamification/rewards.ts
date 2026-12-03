/**
 * Belohnungsregeln. Leitlinien:
 * - Belohnt wird Lernen, nicht Klicken: Coins für eine Frage gibt es höchstens einmal pro Tag.
 * - Keine Strafen: Falsche Antworten kosten nie Coins und bringen etwas XP ("Versuchen zählt").
 * - Echte Meilensteine (gefestigte Fragen, bestandene Simulationen) bringen am meisten.
 * Alle Werte an einer Stelle, damit sie aus Nutzungsdaten nachjustiert werden können.
 */
export const REWARDS = {
  correctAnswer: { coins: 2, xp: 10 },
  /** Wiederholt richtig am selben Tag: keine Coins, wenig XP. */
  repeatSameDay: { coins: 0, xp: 2 },
  wrongAnswer: { coins: 0, xp: 2 },
  questionMastered: { coins: 5, xp: 15 },
  sessionCompleted: { coins: 10, xp: 20 },
  perfectSessionBonus: { coins: 10, xp: 20 },
  /** Eine Runde zählt erst ab so vielen beantworteten Fragen als abgeschlossen. */
  minSessionAnswers: 5,
  dailyGoalReached: { coins: 15, xp: 25 },
  examCompleted: { coins: 10, xp: 30 },
  examPassedBonus: { coins: 40, xp: 60 },
  examPerfectBonus: { coins: 30, xp: 40 },
  /** Nur so viele Simulationen pro Tag werden belohnt. */
  rewardedExamsPerDay: 3,
  levelUp: { coins: 25, xp: 0 },
  streakMilestones: { 3: 10, 7: 30, 14: 50, 30: 100, 60: 150, 100: 250 } as Record<number, number>
} as const;

export type RewardReason =
  | 'correct_answer'
  | 'repeat_same_day'
  | 'wrong_answer'
  | 'question_mastered'
  | 'session_completed'
  | 'perfect_session'
  | 'daily_goal'
  | 'exam_completed'
  | 'exam_passed'
  | 'exam_perfect'
  | 'level_up'
  | 'streak_milestone'
  | 'achievement';

export interface RewardLine {
  reason: RewardReason;
  coins: number;
  xp: number;
  /** z. B. ID des Abzeichens oder Streak-Länge */
  ref?: string;
}

export const sumCoins = (lines: RewardLine[]) => lines.reduce((s, l) => s + l.coins, 0);
export const sumXp = (lines: RewardLine[]) => lines.reduce((s, l) => s + l.xp, 0);
