/**
 * Zeit und Zufall werden injiziert, damit die Logik deterministisch testbar bleibt.
 * Ein "Tag" ist die Anzahl lokaler Kalendertage seit 1970-01-01.
 */

export type DayNumber = number;

/** Lokaler Kalendertag eines Zeitpunkts. `offsetMinutes` = Date#getTimezoneOffset(). */
export function toDayNumber(epochMs: number, offsetMinutes: number): DayNumber {
  return Math.floor((epochMs - offsetMinutes * 60_000) / 86_400_000);
}

export function dayNumberFromDate(d: Date): DayNumber {
  return toDayNumber(d.getTime(), d.getTimezoneOffset());
}

/** "2027-03-15" → Tag. Kalenderdatum ohne Zeitzone. */
export function dayNumberFromIso(iso: string): DayNumber {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) throw new Error(`Ungültiges Datum: ${iso}`);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export type Rng = () => number;

/** Reproduzierbarer Zufallsgenerator (mulberry32). */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}
