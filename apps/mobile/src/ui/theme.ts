/**
 * Design-Tokens. Grundlook: dunkles Navy mit blauen Akzenten, Orange für Coins und
 * Schwachstellen, Grün für Prüfung und Erfolg. Shop-Themes tauschen nur einzelne Tokens.
 */
export interface Palette {
  bg: string;
  bgGlow: string;
  card: string;
  cardBorder: string;
  cardRaised: string;
  text: string;
  textMuted: string;
  textFaint: string;
  primary: string;
  primarySoft: string;
  onPrimary: string;
  coin: string;
  coinSoft: string;
  warn: string;
  success: string;
  successSoft: string;
  danger: string;
  dangerSoft: string;
  track: string;
}

const base: Palette = {
  bg: '#070d1c',
  bgGlow: '#0d1a3a',
  card: '#0f182c',
  cardBorder: '#1e2a44',
  cardRaised: '#16223b',
  text: '#f3f6fc',
  textMuted: '#a5b0c6',
  textFaint: '#6b7894',
  primary: '#2f7bff',
  primarySoft: '#16305e',
  onPrimary: '#ffffff',
  coin: '#f5b62a',
  coinSoft: '#3a2c0c',
  warn: '#ff8a1f',
  success: '#2fbf5b',
  successSoft: '#123d24',
  danger: '#ff5a5f',
  dangerSoft: '#40171c',
  track: '#22304d'
};

/** Shop-Themes (IDs aus dem Shop-Katalog in @fahrschule/core). */
export const PALETTES: Record<string, Palette> = {
  default: base,
  theme_nachtfahrt: { ...base, bg: '#05060d', bgGlow: '#1b1238', card: '#0d0d1d', cardRaised: '#15152b', cardBorder: '#26244a', primary: '#8a6bff', primarySoft: '#2a2160', track: '#2a2850' },
  theme_alpenpass: { ...base, bg: '#06141a', bgGlow: '#0b2d38', card: '#0c1f27', cardRaised: '#112a34', cardBorder: '#1b3d4a', primary: '#20b6d6', primarySoft: '#0f3b47', track: '#1d3f4b' },
  theme_dark_neon: { ...base, bg: '#020409', bgGlow: '#032b36', card: '#070d16', cardRaised: '#0c1622', cardBorder: '#0f3442', primary: '#19d3f0', primarySoft: '#06323d', onPrimary: '#001318', track: '#0f2a35' },
  theme_road: { ...base, bg: '#0e0f11', bgGlow: '#2a2a1a', card: '#18191c', cardRaised: '#212327', cardBorder: '#33353a', primary: '#f2c230', primarySoft: '#3a3214', onPrimary: '#1b1600', track: '#33353a' },
  theme_kuestenstrasse: { ...base, bg: '#140b0a', bgGlow: '#3a1a14', card: '#1f1311', cardRaised: '#2a1a17', cardBorder: '#432822', primary: '#ff7a59', primarySoft: '#4a2219', track: '#4a2c25' }
};

/** Shop-Hintergründe: farbiger Schein oben auf dem Startbildschirm. */
export const BACKGROUND_GLOW: Record<string, string> = {
  bg_landstrasse: '#173d24',
  bg_skyline: '#3b1d4d'
};

export const AVATARS: Record<string, string> = {
  default: '🚗',
  avatar_fuchs: '🦊',
  avatar_eule: '🦉',
  avatar_roboter: '🤖',
  avatar_astronautin: '👩‍🚀',
  special_avatar_schneemann: '⛄',
  special_avatar_sonne: '😎'
};

/** Avatar-Rahmen aus dem Shop. */
export const FRAMES: Record<string, string> = {
  frame_gold: '#f5b62a',
  frame_neon: '#19e3ff',
  special_frame_gruenes_licht: '#2fbf5b'
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, md: 16, lg: 22, pill: 999 } as const;
export const font = {
  h1: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.4 },
  h2: { fontSize: 21, fontWeight: '700' as const },
  h3: { fontSize: 17, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  small: { fontSize: 13, fontWeight: '500' as const },
  tiny: { fontSize: 11, fontWeight: '600' as const }
};
