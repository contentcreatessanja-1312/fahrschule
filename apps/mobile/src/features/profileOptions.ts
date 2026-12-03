/** Prüfungstermin bequem wählen statt Datum tippen. */
export const EXAM_DATE_CHOICES: { label: string; days: number | null }[] = [
  { label: 'In 2 Wochen', days: 14 },
  { label: 'In 1 Monat', days: 30 },
  { label: 'In 2 Monaten', days: 60 },
  { label: 'Weiß ich noch nicht', days: null }
];

export function isoInDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
