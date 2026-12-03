/**
 * AdMob-Konfiguration.
 *
 * ▶ HIER EINSTELLEN: Ad-Unit-ID für Rewarded-Videos.
 *   Die App-ID steht zusätzlich in apps/mobile/app.json (Plugin „react-native-google-mobile-ads“),
 *   weil sie beim nativen Build in AndroidManifest/Info.plist geschrieben wird.
 *   Coins pro Video und das Limit (8 in 24 Stunden) stehen in
 *   packages/core/src/gamification/adRewards.ts (AD_REWARD).
 */
export const ADMOB = {
  appId: 'ca-app-pub-1863551229183210~5218048830',
  rewardedUnitId: 'ca-app-pub-1863551229183210/8307458639',
  /**
   * In Entwicklungs-Builds immer Googles Test-Anzeigen verwenden: Klicks auf echte Anzeigen
   * während der Entwicklung verstoßen gegen die AdMob-Richtlinien.
   * Auch Test-Builds aus GitHub Actions nutzen Test-Anzeigen (EXPO_PUBLIC_ADMOB_TEST=1),
   * außer man startet den Build ausdrücklich mit „echte Werbung“.
   */
  useTestAds: __DEV__ || process.env.EXPO_PUBLIC_ADMOB_TEST === '1',
  /** Nach einem Ladefehler (z. B. offline) erneut versuchen, mit wachsender Pause. */
  retryDelaysMs: [15_000, 60_000, 300_000]
} as const;
