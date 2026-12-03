import { describe, expect, it } from 'vitest';
import { analyze, type ProgressMap } from '../src/analytics';
import { buildExam, selectQuestions } from '../src/selection';
import { applyAnswer, isMastered } from '../src/srs';
import { seededRng } from '../src/time';
import { makeBank } from './fixtures';

describe('Spaced Repetition', () => {
  it('festigt eine Frage nur über mehrere Tage', () => {
    let p = applyAnswer(undefined, true, 100, 5000);
    expect(p.box).toBe(2);
    for (let i = 0; i < 10; i++) p = applyAnswer(p, true, 100, 5000);
    expect(isMastered(p)).toBe(false); // am selben Tag kein Aufstieg
    p = applyAnswer(p, true, 101, 5000);
    expect(p.box).toBe(3);
    expect(isMastered(p)).toBe(true);
    expect(p.due).toBe(104);
  });
  it('setzt nach einem Fehler zurück und plant sofort neu', () => {
    let p = applyAnswer(undefined, true, 1, 0);
    p = applyAnswer(p, true, 2, 0);
    p = applyAnswer(p, false, 5, 0);
    expect(p.box).toBe(1);
    expect(p.due).toBe(5);
    expect(p.recent).toBe('110');
  });
  it('kappt Hintergrundzeiten', () => {
    expect(applyAnswer(undefined, true, 1, 3_600_000).totalTimeMs).toBe(180_000);
  });
});

describe('Analyse und Auswahl', () => {
  const bank = makeBank();
  const wrongOn = (ids: string[], day = 10): ProgressMap =>
    Object.fromEntries(ids.map((id) => [id, applyAnswer(applyAnswer(undefined, false, day, 4000), false, day, 4000)]));

  it('erkennt das schwächste Lernziel', () => {
    const progress: ProgressMap = { ...wrongOn(['B-12', 'B-13']) };
    for (const id of ['A-0', 'A-1', 'B-0', 'B-1']) progress[id] = applyAnswer(applyAnswer(undefined, true, 8, 3000), true, 9, 3000);
    const a = analyze(bank, progress);
    expect(a.weakestObjectives[0]?.id).toBe('b.2');
    expect(a.objectives['b.2']?.errorRate).toBe(1);
  });

  it('stellt zuletzt falsche Fragen zuerst, aber nicht nur ein Lernziel', () => {
    const progress = wrongOn(['A-0', 'A-1', 'A-2', 'A-3', 'A-4', 'A-5', 'A-6', 'A-7']);
    const picked = selectQuestions(bank, progress, { mode: 'adaptive', size: 8, day: 10, rng: seededRng(1) });
    const fromA1 = picked.filter((q) => q.objectives.includes('a.1')).length;
    expect(fromA1).toBeGreaterThan(0);
    expect(fromA1).toBeLessThanOrEqual(2); // höchstens ein Viertel der Runde
  });

  it('filtert nach Thema und Lernziel', () => {
    const rng = seededRng(2);
    expect(selectQuestions(bank, {}, { mode: 'free', size: 50, day: 1, rng, topic: 'z' }).every((q) => q.topic === 'z')).toBe(true);
    const obj = selectQuestions(bank, {}, { mode: 'adaptive', size: 50, day: 1, rng, objective: 'b.2' });
    expect(obj).toHaveLength(10);
    expect(obj.every((q) => q.objectives.includes('b.2'))).toBe(true);
  });

  it('liefert im Fehlermodus nur Fragen mit Fehlern', () => {
    const progress = wrongOn(['A-3', 'Z-2']);
    const picked = selectQuestions(bank, progress, { mode: 'errors', size: 10, day: 10, rng: seededRng(3) });
    expect(picked.map((q) => q.id).sort()).toEqual(['A-3', 'Z-2']);
  });

  it('baut Simulationen mit 20 Grundstoff- und 10 Zusatzfragen und meidet kürzlich genutzte', () => {
    const first = buildExam(bank, seededRng(4));
    expect(first.filter((q) => q.part === 'grundstoff')).toHaveLength(20);
    expect(first.filter((q) => q.part === 'zusatz_b')).toHaveLength(10);
    const recent = new Set(first.map((q) => q.id));
    const second = buildExam(bank, seededRng(5), recent);
    const repeatedZ = second.filter((q) => q.part === 'zusatz_b' && recent.has(q.id)).length;
    expect(repeatedZ).toBe(5); // 15 Zusatzfragen: 5 neue zuerst, dann 5 Wiederholungen
  });
});
