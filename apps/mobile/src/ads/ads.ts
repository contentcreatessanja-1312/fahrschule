/**
 * Werbe-Schnittstelle der App. Diese Datei ist die Variante für Web (und alles ohne
 * nativen AdMob-Baustein): Es gibt keine Videos, die App läuft ganz normal weiter.
 * Die echte Umsetzung für iOS/Android steht in ads.native.ts (Metro wählt sie automatisch).
 */
export type ShowResult = 'earned' | 'dismissed' | 'unavailable';

export interface AdsState {
  /** Plattform unterstützt Rewarded-Videos (false im Web und in Expo Go) */
  supported: boolean;
  /** Einwilligung und SDK erlauben Anzeigenanfragen */
  canRequestAds: boolean;
  /** Ein Video ist geladen und kann sofort gezeigt werden */
  ready: boolean;
  loading: boolean;
  /** Nutzer muss die Datenschutz-Optionen jederzeit wieder öffnen können (DSGVO) */
  privacyOptionsRequired: boolean;
}

const state: AdsState = { supported: false, canRequestAds: false, ready: false, loading: false, privacyOptionsRequired: false };

export const ads = {
  getState: (): AdsState => state,
  subscribe: (_cb: () => void) => () => {},
  init: async (): Promise<void> => {},
  load: (): void => {},
  showRewarded: async (_onEarned: () => void): Promise<ShowResult> => 'unavailable',
  showPrivacyOptions: async (): Promise<void> => {}
};
