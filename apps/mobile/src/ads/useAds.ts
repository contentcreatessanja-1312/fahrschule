import { useSyncExternalStore } from 'react';
import { ads, type AdsState } from './ads';

/** Aktueller Werbe-Zustand (Einwilligung, Video geladen …) als React-Hook. */
export function useAds(): AdsState {
  return useSyncExternalStore(ads.subscribe, ads.getState, ads.getState);
}
