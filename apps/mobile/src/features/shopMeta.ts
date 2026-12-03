import { ITEM, type RewardReason, type ShopCategory } from '@fahrschule/core';
import type { IconName } from '@/ui/Icon';

/** Darstellung der Shop-Artikel: Icon und Akzentfarbe der Karte. */
export const ITEM_LOOK: Record<string, { icon: IconName; accent: string }> = {
  [ITEM.tip]: { icon: 'bulb', accent: '#2f7bff' },
  [ITEM.skip]: { icon: 'skip', accent: '#f5b62a' },
  [ITEM.time30]: { icon: 'clock', accent: '#19b8f0' },
  [ITEM.time60]: { icon: 'clock', accent: '#19b8f0' },
  [ITEM.secondChance]: { icon: 'heart', accent: '#ff5a5f' },
  [ITEM.joker5050]: { icon: 'target', accent: '#2f7bff' },
  [ITEM.focus]: { icon: 'target', accent: '#9b6bff' },
  [ITEM.explain]: { icon: 'doc', accent: '#2fbf5b' },
  [ITEM.mentor]: { icon: 'mentor', accent: '#2fbf5b' },
  [ITEM.streakFreeze]: { icon: 'flame', accent: '#ff8a1f' },
  [ITEM.coins2x]: { icon: 'star', accent: '#f5b62a' },
  [ITEM.xp2x]: { icon: 'bolt', accent: '#9b6bff' },
  [ITEM.analysis]: { icon: 'chart', accent: '#2f7bff' },
  game_reaktion: { icon: 'bolt', accent: '#ff5a5f' },
  game_schilder_memory: { icon: 'sign', accent: '#2f7bff' },
  game_bremsweg_schaetzen: { icon: 'target', accent: '#ff8a1f' },
  game_vorfahrt_puzzle: { icon: 'game', accent: '#6b7894' },
  mode_schilder_blitz: { icon: 'sign', accent: '#f5b62a' },
  mode_ueberleben: { icon: 'heart', accent: '#ff5a5f' },
  mode_zeitrennen: { icon: 'clock', accent: '#19b8f0' },
  [ITEM.extraLife]: { icon: 'heart', accent: '#ff5a5f' },
  special_frame_gruenes_licht: { icon: 'shield', accent: '#2fbf5b' }
};

export const lookOf = (id: string, category: ShopCategory) =>
  ITEM_LOOK[id] ?? { icon: (category === 'cosmetic' ? 'palette' : category === 'special' ? 'gift' : 'star') as IconName, accent: '#2f7bff' };

/** Lesbare Gründe für das Coin-Protokoll. */
export const REASON_LABEL: Record<RewardReason | 'purchase', string> = {
  correct_answer: 'Richtige Antwort',
  repeat_same_day: 'Wiederholung',
  wrong_answer: 'Versuch',
  question_mastered: 'Frage gefestigt',
  session_completed: 'Runde abgeschlossen',
  perfect_session: 'Perfekte Runde',
  daily_goal: 'Tagesziel',
  exam_completed: 'Simulation abgeschlossen',
  exam_passed: 'Simulation bestanden',
  exam_perfect: 'Fehlerfreie Simulation',
  level_up: 'Level-Aufstieg',
  streak_milestone: 'Serien-Meilenstein',
  achievement: 'Abzeichen',
  topic_mastered: 'Thema gemeistert',
  weakness_mastered: 'Schwachstelle besiegt',
  challenge: 'Tages-Challenge',
  all_challenges: 'Alle Challenges',
  weekly_goal: 'Wochenziel',
  minigame: 'Mini-Spiel',
  daily_box: 'Tagesbox',
  ad_reward: 'Video angesehen',
  purchase: 'Einkauf'
};

/** Restlaufzeit eines Boosters, z. B. „noch 42 Min“. */
export function remaining(until: number, now: number): string | null {
  const ms = until - now;
  if (ms <= 0) return null;
  const min = Math.ceil(ms / 60_000);
  return min >= 90 ? `noch ${Math.round(min / 60)} Std` : `noch ${min} Min`;
}
