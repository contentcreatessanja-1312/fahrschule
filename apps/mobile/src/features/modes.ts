import { ITEM, SESSION_PRESETS, type PracticeMode, type SessionConfig } from '@fahrschule/core';

/** Übungsmodi der App, inklusive der im Shop freischaltbaren Spezialmodi. */
export type AppMode = PracticeMode | 'survival' | 'signs' | 'race' | 'focus';

export interface ModeInfo {
  mode: AppMode;
  title: string;
  description: string;
  icon: 'brain' | 'bolt' | 'target' | 'book' | 'heart' | 'sign' | 'star' | 'clock';
  config: SessionConfig;
  /** Shop-Artikel, der den Modus freischaltet */
  unlock?: string;
  /** Verbrauchsartikel, den jede Runde kostet (Fokus-Session) */
  consumes?: string;
  /** Bestleistung wird gespeichert (Spiel-ID für Rekorde) */
  record?: string;
  /** Zeitbonus erlaubt */
  timeBonus?: boolean;
}

export const MODES: Record<AppMode, ModeInfo> = {
  adaptive: { mode: 'adaptive', title: 'Tagesquiz', description: 'Fehler, fällige Wiederholungen und Schwachstellen zuerst.', icon: 'brain', config: SESSION_PRESETS.adaptive },
  quick: { mode: 'quick', title: 'Schnellquiz', description: '5 bunte Fragen für zwischendurch.', icon: 'bolt', config: SESSION_PRESETS.quick },
  errors: { mode: 'errors', title: 'Fehler wiederholen', description: 'Nur Fragen, die zuletzt nicht saßen.', icon: 'target', config: SESSION_PRESETS.errors },
  unseen: { mode: 'unseen', title: 'Neue Fragen', description: 'Fragen, die du noch nie gesehen hast.', icon: 'star', config: SESSION_PRESETS.unseen },
  free: { mode: 'free', title: 'Freies Üben', description: 'Zufällige Fragen aus allen Themen.', icon: 'book', config: SESSION_PRESETS.free },
  topic: { mode: 'topic', title: 'Thema üben', description: 'Ein Thema gezielt lernen.', icon: 'book', config: SESSION_PRESETS.topic },
  survival: { mode: 'survival', title: 'Überlebensmodus', description: 'Drei Leben, die Fragen werden immer schwerer.', icon: 'heart', config: SESSION_PRESETS.survival, unlock: 'mode_ueberleben' },
  signs: { mode: 'signs', title: 'Schilder-Blitz', description: '60 Sekunden, so viele Zeichen wie möglich.', icon: 'sign', config: { ...SESSION_PRESETS.quick, timeLimitSec: 60, allowJokers: false }, unlock: 'mode_schilder_blitz', record: 'mode_schilder_blitz', timeBonus: true },
  race: { mode: 'race', title: 'Zeitrennen', description: '2 Minuten, so viele richtige Antworten wie möglich.', icon: 'clock', config: { ...SESSION_PRESETS.quick, timeLimitSec: 120, allowJokers: false }, unlock: 'mode_zeitrennen', record: 'mode_zeitrennen' },
  focus: { mode: 'focus', title: 'Fokus-Session', description: '15 Fragen aus deinen schwächsten Lernzielen, doppelte Coins.', icon: 'target', config: SESSION_PRESETS.adaptive, consumes: ITEM.focus }
};

export const JOKER = ITEM.joker5050;
export const EXTRA_LIFE = ITEM.extraLife;
