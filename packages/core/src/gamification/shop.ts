/**
 * Shop-Katalog. Alles ist mit Coins erspielbar; nichts davon verschafft einen Vorteil
 * in der Prüfungssimulation oder bei der Bereitschaftsprüfung (Joker sind dort gesperrt).
 * Preise sind so gewählt, dass ein erster Artikel nach etwa zwei Lerntagen erreichbar ist.
 */
export type ShopCategory = 'avatar' | 'theme' | 'background' | 'minigame' | 'boost' | 'mode';
export type CosmeticSlot = 'avatar' | 'theme' | 'background';

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  category: ShopCategory;
  price: number;
  kind: 'permanent' | 'consumable';
  slot?: CosmeticSlot;
  minLevel?: number;
  maxStack?: number;
}

export const ITEM = {
  joker5050: 'boost_joker_5050',
  extraLife: 'boost_extra_leben',
  streakFreeze: 'boost_streak_schutz'
} as const;

export const SHOP_ITEMS: readonly ShopItem[] = [
  // Avatare
  { id: 'avatar_fuchs', name: 'Fuchs', description: 'Schlau und schnell an jeder Kreuzung.', category: 'avatar', price: 80, kind: 'permanent', slot: 'avatar' },
  { id: 'avatar_eule', name: 'Eule', description: 'Sieht auch bei Nacht jedes Schild.', category: 'avatar', price: 80, kind: 'permanent', slot: 'avatar' },
  { id: 'avatar_roboter', name: 'Roboter', description: 'Rechnet Bremswege im Kopf.', category: 'avatar', price: 150, kind: 'permanent', slot: 'avatar', minLevel: 3 },
  { id: 'avatar_astronautin', name: 'Astronautin', description: 'Für alle, die hoch hinaus wollen.', category: 'avatar', price: 250, kind: 'permanent', slot: 'avatar', minLevel: 6 },
  // Themes
  { id: 'theme_nachtfahrt', name: 'Nachtfahrt', description: 'Dunkles Theme mit Straßenlaternen-Akzent.', category: 'theme', price: 150, kind: 'permanent', slot: 'theme' },
  { id: 'theme_alpenpass', name: 'Alpenpass', description: 'Kühles Bergblau und frische Luft.', category: 'theme', price: 200, kind: 'permanent', slot: 'theme', minLevel: 4 },
  { id: 'theme_kuestenstrasse', name: 'Küstenstraße', description: 'Sand, Meer und Sonnenuntergang.', category: 'theme', price: 200, kind: 'permanent', slot: 'theme', minLevel: 4 },
  // Hintergründe
  { id: 'bg_landstrasse', name: 'Landstraße', description: 'Felder und Alleebäume hinter deinen Fragen.', category: 'background', price: 120, kind: 'permanent', slot: 'background' },
  { id: 'bg_skyline', name: 'Skyline', description: 'Stadtverkehr bei Abendlicht.', category: 'background', price: 120, kind: 'permanent', slot: 'background' },
  // Mini-Spiele
  { id: 'game_schilder_memory', name: 'Schilder-Memory', description: 'Finde Paare aus Zeichen und Bedeutung.', category: 'minigame', price: 200, kind: 'permanent', minLevel: 2 },
  { id: 'game_bremsweg_schaetzen', name: 'Bremsweg-Schätzen', description: 'Wie weit rollt das Auto? Schätze und lerne die Faustformeln.', category: 'minigame', price: 250, kind: 'permanent', minLevel: 3 },
  { id: 'game_vorfahrt_puzzle', name: 'Vorfahrt-Puzzle', description: 'Bringe die Fahrzeuge in die richtige Reihenfolge.', category: 'minigame', price: 300, kind: 'permanent', minLevel: 4 },
  // Boosts (Verbrauch)
  { id: ITEM.joker5050, name: '50:50-Joker', description: 'Streicht in Übungsmodi eine falsche Antwort.', category: 'boost', price: 30, kind: 'consumable', maxStack: 10 },
  { id: ITEM.extraLife, name: 'Extra-Leben', description: 'Ein zusätzliches Leben im Überlebensmodus.', category: 'boost', price: 40, kind: 'consumable', maxStack: 5 },
  { id: ITEM.streakFreeze, name: 'Streak-Schutz', description: 'Rettet deine Serie, wenn du einen Tag aussetzt.', category: 'boost', price: 60, kind: 'consumable', maxStack: 2 },
  // Spezielle Übungsmodi
  { id: 'mode_schilder_blitz', name: 'Schilder-Blitz', description: '60 Sekunden, so viele Zeichen wie möglich.', category: 'mode', price: 150, kind: 'permanent', minLevel: 2 },
  { id: 'mode_ueberleben', name: 'Überlebensmodus', description: 'Drei Leben, die Fragen werden immer schwerer.', category: 'mode', price: 200, kind: 'permanent', minLevel: 3 },
  { id: 'mode_zeitrennen', name: 'Zeitrennen', description: 'Simulation gegen deine Bestzeit.', category: 'mode', price: 250, kind: 'permanent', minLevel: 5 }
];
