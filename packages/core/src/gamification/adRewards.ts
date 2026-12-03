/**
 * Belohnung für freiwillige Rewarded-Videos (AdMob).
 *
 * ▶ HIER EINSTELLEN: Coins pro Video, Höchstzahl und Zeitfenster.
 *   Die Ad-Unit-IDs stehen in apps/mobile/src/ads/config.ts.
 *
 * Das Limit gilt rollierend: höchstens `maxPerWindow` Videos in den letzten `windowMs`
 * Millisekunden. Gespeichert werden nur die Zeitstempel der belohnten Videos (lokal,
 * im Lernstand). Ein Server zur Prüfung (AdMob Server-Side Verification) ist vorbereitet,
 * aber nicht nötig, solange alles lokal läuft.
 */
export const AD_REWARD = {
  coins: 100,
  maxPerWindow: 8,
  windowMs: 24 * 60 * 60 * 1000
} as const;

export interface AdRewardStatus {
  /** Videos im aktuellen Fenster */
  watched: number;
  remaining: number;
  /** Zeitpunkt, ab dem wieder ein Video möglich ist (null, wenn jetzt möglich) */
  nextAt: number | null;
}

/** Nur Zeitstempel innerhalb des Fensters behalten (Speicher bleibt klein). */
export const pruneAdViews = (views: readonly number[], now: number): number[] =>
  views.filter((t) => t > now - AD_REWARD.windowMs && t <= now + 60_000).sort((a, b) => a - b);

export function adRewardStatus(views: readonly number[], now: number): AdRewardStatus {
  const recent = pruneAdViews(views, now);
  const remaining = Math.max(0, AD_REWARD.maxPerWindow - recent.length);
  // Ist das Limit erreicht, wird der älteste Eintrag im Fenster als Nächstes frei.
  const oldest = recent[recent.length - AD_REWARD.maxPerWindow];
  return { watched: recent.length, remaining, nextAt: remaining > 0 || oldest === undefined ? null : oldest + AD_REWARD.windowMs };
}
