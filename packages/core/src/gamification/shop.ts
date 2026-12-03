import { seededRng, type DayNumber } from '../time';

/**
 * Shop-Katalog. Alles ist ausschließlich mit Coins erspielbar (nie mit echtem Geld).
 *
 * Power-Ups sind der Hauptanreiz: echte Lernvorteile. Damit die Bereitschaftsprüfung ehrlich
 * bleibt, gilt: Eine Simulation mit Hilfen (Zeitbonus, Erklärungs-Modus) wird als
 * „Übungssimulation“ gewertet und zählt nicht für den Bereitschafts-Check. Eine Zweite Chance
 * rettet Leben und Runde, die Frage kommt aber trotzdem in die Wiederholung.
 */
export type ShopCategory = 'powerup' | 'booster' | 'cosmetic' | 'minigame' | 'special';
export type CosmeticSlot = 'avatar' | 'theme' | 'background' | 'frame' | 'coinfx';
export type EffectKey = 'coins' | 'xp' | 'mentor';

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  category: ShopCategory;
  price: number;
  /** permanent: einmal kaufen · consumable: Vorrat · timed: wirkt sofort für `minutes` */
  kind: 'permanent' | 'consumable' | 'timed';
  slot?: CosmeticSlot;
  minLevel?: number;
  maxStack?: number;
  effect?: { key: EffectKey; minutes: number };
  /** Nur in diesen Monaten kaufbar (1–12), z. B. saisonale Artikel */
  months?: number[];
  /** Nur kaufbar, wenn der Bereitschafts-Check auf „bereit“ steht */
  requiresReady?: boolean;
  /** Noch nicht spielbar oder ohne Inhalte: sichtbar, aber nicht kaufbar */
  comingSoon?: boolean;
}

export const ITEM = {
  joker5050: 'boost_joker_5050',
  extraLife: 'boost_extra_leben',
  streakFreeze: 'boost_streak_schutz',
  tip: 'powerup_tipp',
  skip: 'powerup_ueberspringen',
  secondChance: 'powerup_zweite_chance',
  time30: 'powerup_zeit_30',
  time60: 'powerup_zeit_60',
  focus: 'powerup_fokus',
  explain: 'powerup_erklaerung',
  mentor: 'powerup_mentor',
  coins2x: 'booster_coins_2x',
  xp2x: 'booster_xp_2x',
  analysis: 'booster_analyse'
} as const;

export const SHOP_ITEMS: readonly ShopItem[] = [
  // ── Power-Ups & Lernvorteile ──
  { id: ITEM.tip, name: 'Tipp einlösen', description: 'Markiert eine falsche Antwort und zeigt dir, zu welchem Lernziel die Frage gehört.', category: 'powerup', price: 45, kind: 'consumable', maxStack: 10 },
  { id: ITEM.skip, name: 'Frage überspringen', description: 'Schiebt eine schwierige Frage ans Ende der Runde. Du machst später weiter.', category: 'powerup', price: 35, kind: 'consumable', maxStack: 10 },
  { id: ITEM.time30, name: 'Zeitbonus +30 s', description: 'Mehr Zeit in Simulation, Schilder-Blitz oder Zeitrennen.', category: 'powerup', price: 50, kind: 'consumable', maxStack: 5 },
  { id: ITEM.time60, name: 'Zeitbonus +60 s', description: 'Eine ganze Minute extra für zeitgebundene Runden.', category: 'powerup', price: 90, kind: 'consumable', maxStack: 5 },
  { id: ITEM.secondChance, name: 'Zweite Chance', description: 'Nach einer falschen Antwort noch einmal antworten. Leben und Serie bleiben, die Frage kommt trotzdem in die Wiederholung.', category: 'powerup', price: 60, kind: 'consumable', maxStack: 5 },
  { id: ITEM.joker5050, name: '50:50-Joker', description: 'Streicht in Übungsrunden die Hälfte der falschen Antworten.', category: 'powerup', price: 30, kind: 'consumable', maxStack: 10 },
  { id: ITEM.focus, name: 'Fokus-Session', description: '15 Fragen nur aus deinen schwächsten Lernzielen, mit doppelten Coins.', category: 'powerup', price: 120, kind: 'consumable', maxStack: 3, minLevel: 2 },
  { id: ITEM.explain, name: 'Erklärungs-Modus', description: 'Eine Simulation, in der du zu jeder Frage die Erklärung aufrufen kannst. Zählt als Übungssimulation.', category: 'powerup', price: 100, kind: 'consumable', maxStack: 3, minLevel: 2 },
  { id: ITEM.mentor, name: 'Mentor-Tag', description: '24 Stunden Mentor: persönlicher Tagesplan, Hinweise nach jedem Fehler und Lernziel-Analyse.', category: 'powerup', price: 250, kind: 'timed', effect: { key: 'mentor', minutes: 24 * 60 }, minLevel: 3 },
  { id: ITEM.streakFreeze, name: 'Streak-Schutz', description: 'Rettet deine Serie automatisch, wenn du einen Tag aussetzt.', category: 'powerup', price: 80, kind: 'consumable', maxStack: 2 },

  // ── Fortschritts-Booster ──
  { id: ITEM.coins2x, name: 'Doppelte Coins', description: 'Eine Stunde lang doppelte Coins für alles, was du lernst.', category: 'booster', price: 150, kind: 'timed', effect: { key: 'coins', minutes: 60 } },
  { id: ITEM.xp2x, name: 'XP-Boost', description: 'Eine Stunde lang doppelte XP: schneller zum nächsten Level.', category: 'booster', price: 100, kind: 'timed', effect: { key: 'xp', minutes: 60 } },
  { id: ITEM.analysis, name: 'Detail-Analyse', description: 'Schaltet die ausführliche Schwachstellen-Analyse je Lernziel frei: Trefferquote, Zeit, Wiederholungen.', category: 'booster', price: 300, kind: 'permanent', minLevel: 2 },

  // ── Kosmetik & Personalisierung ──
  { id: 'theme_dark_neon', name: 'Dark Neon', description: 'Tiefschwarz mit leuchtendem Cyan.', category: 'cosmetic', price: 200, kind: 'permanent', slot: 'theme' },
  { id: 'theme_road', name: 'Road-Style', description: 'Asphaltgrau mit Fahrbahn-Gelb.', category: 'cosmetic', price: 200, kind: 'permanent', slot: 'theme', minLevel: 3 },
  { id: 'theme_nachtfahrt', name: 'Nachtfahrt', description: 'Dunkles Violett mit Straßenlaternen-Akzent.', category: 'cosmetic', price: 150, kind: 'permanent', slot: 'theme' },
  { id: 'theme_alpenpass', name: 'Alpenpass', description: 'Kühles Bergblau und frische Luft.', category: 'cosmetic', price: 200, kind: 'permanent', slot: 'theme', minLevel: 4 },
  { id: 'theme_kuestenstrasse', name: 'Küstenstraße', description: 'Sand, Meer und Sonnenuntergang.', category: 'cosmetic', price: 200, kind: 'permanent', slot: 'theme', minLevel: 4 },
  { id: 'avatar_fuchs', name: 'Fuchs', description: 'Schlau und schnell an jeder Kreuzung.', category: 'cosmetic', price: 80, kind: 'permanent', slot: 'avatar' },
  { id: 'avatar_eule', name: 'Eule', description: 'Sieht auch bei Nacht jedes Schild.', category: 'cosmetic', price: 80, kind: 'permanent', slot: 'avatar' },
  { id: 'avatar_roboter', name: 'Roboter', description: 'Rechnet Bremswege im Kopf.', category: 'cosmetic', price: 150, kind: 'permanent', slot: 'avatar', minLevel: 3 },
  { id: 'avatar_astronautin', name: 'Astronautin', description: 'Für alle, die hoch hinaus wollen.', category: 'cosmetic', price: 250, kind: 'permanent', slot: 'avatar', minLevel: 6 },
  { id: 'frame_gold', name: 'Goldrahmen', description: 'Ein goldener Rahmen um deinen Avatar.', category: 'cosmetic', price: 120, kind: 'permanent', slot: 'frame' },
  { id: 'frame_neon', name: 'Neonrahmen', description: 'Leuchtender Cyan-Rahmen.', category: 'cosmetic', price: 120, kind: 'permanent', slot: 'frame', minLevel: 2 },
  { id: 'bg_landstrasse', name: 'Landstraße', description: 'Grüner Schein von Feldern und Alleebäumen.', category: 'cosmetic', price: 120, kind: 'permanent', slot: 'background' },
  { id: 'bg_skyline', name: 'Skyline', description: 'Stadtverkehr bei Abendlicht.', category: 'cosmetic', price: 120, kind: 'permanent', slot: 'background' },
  { id: 'coinfx_goldregen', name: 'Goldregen', description: 'Bei jeder richtigen Antwort regnet es Coins.', category: 'cosmetic', price: 140, kind: 'permanent', slot: 'coinfx' },
  { id: 'coinfx_funken', name: 'Funkenflug', description: 'Richtige Antworten sprühen Funken.', category: 'cosmetic', price: 140, kind: 'permanent', slot: 'coinfx', minLevel: 2 },
  { id: 'sound_motor', name: 'Sound-Pack Motor', description: 'Motorbrummen und Hupe als Feedback-Sounds.', category: 'cosmetic', price: 150, kind: 'permanent', comingSoon: true },

  // ── Mini-Spiele & Belohnungen ──
  { id: 'game_reaktion', name: 'Reaktionstest', description: 'Wie schnell bremst du? Miss deine Reaktionszeit und lerne den Reaktionsweg.', category: 'minigame', price: 120, kind: 'permanent' },
  { id: 'game_schilder_memory', name: 'Schilder-Memory', description: 'Finde Paare aus Verkehrszeichen und Bedeutung.', category: 'minigame', price: 180, kind: 'permanent', minLevel: 2 },
  { id: 'game_bremsweg_schaetzen', name: 'Bremsweg-Schätzen', description: 'Wie lang ist der Anhalteweg? Schätze mit den Faustformeln.', category: 'minigame', price: 220, kind: 'permanent', minLevel: 3 },
  { id: 'game_vorfahrt_puzzle', name: 'Vorfahrt-Puzzle', description: 'Bringe die Fahrzeuge an der Kreuzung in die richtige Reihenfolge.', category: 'minigame', price: 300, kind: 'permanent', minLevel: 4, comingSoon: true },
  { id: 'mode_schilder_blitz', name: 'Schilder-Blitz', description: '60 Sekunden, so viele Zeichen wie möglich.', category: 'minigame', price: 150, kind: 'permanent', minLevel: 2 },
  { id: 'mode_ueberleben', name: 'Überlebensmodus', description: 'Drei Leben, die Fragen werden immer schwerer.', category: 'minigame', price: 200, kind: 'permanent', minLevel: 3 },
  { id: 'mode_zeitrennen', name: 'Zeitrennen', description: '2 Minuten, so viele richtige Antworten wie möglich: Schlag deinen Rekord.', category: 'minigame', price: 250, kind: 'permanent', minLevel: 4 },
  { id: ITEM.extraLife, name: 'Extra-Leben', description: 'Weiterspielen im Überlebensmodus, wenn alle Leben weg sind.', category: 'minigame', price: 40, kind: 'consumable', maxStack: 5 },

  // ── Spezial & Limited ──
  { id: 'special_avatar_schneemann', name: 'Winterfahrer', description: 'Saisonal: nur von Dezember bis Februar erhältlich.', category: 'special', price: 180, kind: 'permanent', slot: 'avatar', months: [12, 1, 2] },
  { id: 'special_avatar_sonne', name: 'Sommerfahrer', description: 'Saisonal: nur von Juni bis August erhältlich.', category: 'special', price: 180, kind: 'permanent', slot: 'avatar', months: [6, 7, 8] },
  { id: 'special_frame_gruenes_licht', name: 'Grünes Licht', description: 'Exklusiver Rahmen für alle, die der Bereitschafts-Check für prüfungsreif hält.', category: 'special', price: 300, kind: 'permanent', slot: 'frame', requiresReady: true }
];

export const itemById = (id: string, catalog: readonly ShopItem[] = SHOP_ITEMS) => catalog.find((i) => i.id === id);

/** Montag als Wochenbeginn: Tag 0 (1.1.1970) war ein Donnerstag. */
export const weekOf = (day: DayNumber): number => Math.floor((day + 3) / 7);

/** Angebot der Woche: ein Power-Up oder Kosmetik-Artikel mit 30 % Rabatt, für alle gleich. */
export const WEEKLY_DISCOUNT = 0.3;
export function weeklyOffer(day: DayNumber, catalog: readonly ShopItem[] = SHOP_ITEMS): ShopItem | null {
  const pool = catalog.filter((i) => (i.category === 'powerup' || i.category === 'cosmetic' || i.category === 'booster') && !i.comingSoon && i.price >= 60);
  if (!pool.length) return null;
  const rng = seededRng(weekOf(day) * 7919 + 13);
  return pool[Math.floor(rng() * pool.length)] ?? null;
}

/** Tagesaktueller Preis (mit Wochenrabatt). */
export function priceOf(item: ShopItem, day: DayNumber | null, catalog: readonly ShopItem[] = SHOP_ITEMS): number {
  if (day === null) return item.price;
  return weeklyOffer(day, catalog)?.id === item.id ? Math.round(item.price * (1 - WEEKLY_DISCOUNT)) : item.price;
}

/** Kalendermonat (1–12) eines Tages. */
export const monthOf = (day: DayNumber): number => new Date(day * 86_400_000).getUTCMonth() + 1;
