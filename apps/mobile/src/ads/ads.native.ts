import { ADMOB } from './config';
import type { AdsState, ShowResult } from './ads';

export type { AdsState, ShowResult } from './ads';

/**
 * AdMob für iOS/Android: Einwilligung über Googles UMP (DSGVO/TCF), danach Rewarded-Videos.
 *
 * Grundsätze:
 * - Werbung ist nur ein Zusatz: Jeder Fehler (kein Internet, keine Anzeige, Expo Go ohne
 *   nativen Baustein, abgelehnte Einwilligung) endet still in „kein Video verfügbar“.
 * - Anzeigen werden erst angefragt, wenn UMP `canRequestAds` meldet. Ob personalisiert
 *   wird, regelt die Einwilligung (TCF-String) automatisch.
 * - Die Belohnung gibt es nur beim Ereignis „earned reward“, also nach vollständigem Ansehen.
 */
type Gma = typeof import('react-native-google-mobile-ads');

let G: Gma | null = null;
try {
  // In Expo Go fehlt der native Baustein: Dann gibt es eben keine Videos.
  G = require('react-native-google-mobile-ads') as Gma;
} catch {
  G = null;
}

const state: AdsState = { supported: !!G, canRequestAds: false, ready: false, loading: false, privacyOptionsRequired: false };
const listeners = new Set<() => void>();
const set = (patch: Partial<AdsState>) => {
  Object.assign(state, patch);
  listeners.forEach((l) => l());
};

let initPromise: Promise<void> | null = null;
let rewarded: ReturnType<Gma['RewardedAd']['createForAdRequest']> | null = null;
let retry = 0;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let pending: { onEarned: () => void; earned: boolean; resolve: (r: ShowResult) => void } | null = null;

const unitId = () => (G && ADMOB.useTestAds ? G.TestIds.REWARDED : ADMOB.rewardedUnitId);

async function refreshConsentInfo() {
  if (!G) return;
  try {
    const info = await G.AdsConsent.getConsentInfo();
    set({
      canRequestAds: info.canRequestAds,
      privacyOptionsRequired: info.privacyOptionsRequirementStatus === G.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED
    });
  } catch { /* bleibt beim bisherigen Stand */ }
}

function createRewarded() {
  if (!G || rewarded) return;
  const gma = G;
  const ad = gma.RewardedAd.createForAdRequest(unitId());
  ad.addAdEventListener(gma.RewardedAdEventType.LOADED, () => { retry = 0; set({ ready: true, loading: false }); });
  ad.addAdEventListener(gma.RewardedAdEventType.EARNED_REWARD, () => {
    if (pending && !pending.earned) { pending.earned = true; pending.onEarned(); }
  });
  ad.addAdEventListener(gma.AdEventType.CLOSED, () => {
    const p = pending;
    pending = null;
    set({ ready: false });
    p?.resolve(p.earned ? 'earned' : 'dismissed');
    load(); // nächstes Video vorladen
  });
  ad.addAdEventListener(gma.AdEventType.ERROR, () => {
    set({ ready: false, loading: false });
    if (pending) { const p = pending; pending = null; p.resolve(p.earned ? 'earned' : 'unavailable'); }
    scheduleRetry();
  });
  rewarded = ad;
}

function scheduleRetry() {
  if (retryTimer || retry >= ADMOB.retryDelaysMs.length) return;
  const delay = ADMOB.retryDelaysMs[retry++]!;
  retryTimer = setTimeout(() => { retryTimer = null; load(); }, delay);
}

function load() {
  if (!G || !state.canRequestAds || state.ready || state.loading) return;
  createRewarded();
  set({ loading: true });
  try { rewarded?.load(); } catch { set({ loading: false }); scheduleRetry(); }
}

export const ads = {
  getState: (): AdsState => state,

  subscribe(cb: () => void) {
    listeners.add(cb);
    return () => { listeners.delete(cb); };
  },

  /** Einmal beim App-Start: Einwilligung einholen (Formular nur wenn nötig), SDK starten, Video vorladen. */
  init(): Promise<void> {
    if (!G) return Promise.resolve();
    const gma = G;
    initPromise ??= (async () => {
      try {
        // Volljährigkeit für Datenverarbeitung (DE: 16) ist bei der Theorieprüfung Klasse B
        // (frühestens mit 16 ¾ Jahren) gegeben, daher kein Kinder-Tag.
        await gma.AdsConsent.gatherConsent({ tagForUnderAgeOfConsent: false });
      } catch { /* offline oder Formular-Fehler: Einwilligung aus früherer Sitzung gilt weiter */ }
      await refreshConsentInfo();
      if (!state.canRequestAds) return;
      try {
        await gma.default().initialize();
        load();
      } catch { /* App läuft ohne Werbung weiter */ }
    })();
    return initPromise;
  },

  /** Erneut laden, z. B. wenn der Nutzer den Button sieht und gerade nichts geladen ist. */
  load() {
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
    retry = 0;
    load();
  },

  /** Zeigt das geladene Video. `onEarned` wird höchstens einmal aufgerufen, nur bei vollständigem Ansehen. */
  async showRewarded(onEarned: () => void): Promise<ShowResult> {
    if (!G || !rewarded || !state.ready || pending) return 'unavailable';
    const ad = rewarded;
    return new Promise<ShowResult>((resolve) => {
      pending = { onEarned, earned: false, resolve };
      ad.show().catch(() => {
        const p = pending;
        pending = null;
        set({ ready: false });
        p?.resolve('unavailable');
        load();
      });
    });
  },

  /** DSGVO: Einwilligung jederzeit ändern (Datenschutz-Optionen von Google UMP). */
  async showPrivacyOptions() {
    if (!G) return;
    try { await G.AdsConsent.showPrivacyOptionsForm(); } catch { /* nichts zu tun */ }
    await refreshConsentInfo();
    if (state.canRequestAds) {
      try { await G.default().initialize(); } catch { /* ignorieren */ }
      load();
    } else {
      set({ ready: false });
    }
  }
};
