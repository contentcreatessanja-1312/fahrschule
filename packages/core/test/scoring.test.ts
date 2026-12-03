import { describe, expect, it } from 'vitest';
import { gradeExam, isCorrect, parseGermanNumber } from '../src/scoring';
import { choice, number, RIGHT, WRONG } from './fixtures';

describe('parseGermanNumber', () => {
  it.each([
    ['1,5', 1.5], ['1.5', 1.5], ['3.500', 3500], ['3.500 kg', 3500], [' 50 ', 50], ['0,5', 0.5],
    ['1.234,5', 1234.5], ['80km/h', 80], ['-2', -2]
  ])('%s → %d', (raw, want) => expect(parseGermanNumber(raw)).toBe(want));

  it.each(['', 'abc', '1.2.3', 'km'])('%s ist ungültig', (raw) => expect(parseGermanNumber(raw)).toBeNull());
});

describe('isCorrect', () => {
  const q = choice('X', 'a', 'a.1');
  it('verlangt exakt alle richtigen Antworten', () => {
    expect(isCorrect(q, RIGHT)).toBe(true);
    expect(isCorrect(q, { kind: 'choice', selected: ['b', 'a'] })).toBe(true);
    expect(isCorrect(q, WRONG)).toBe(false);
    expect(isCorrect(q, { kind: 'choice', selected: ['a', 'b', 'c'] })).toBe(false);
    expect(isCorrect(q, { kind: 'choice', selected: [] })).toBe(false);
    expect(isCorrect(q, null)).toBe(false);
  });
  it('prüft Zahlen unabhängig von der Schreibweise', () => {
    const n = number('N', 1.5);
    expect(isCorrect(n, { kind: 'number', raw: '1,5' })).toBe(true);
    expect(isCorrect(n, { kind: 'number', raw: '1,50 m' })).toBe(true);
    expect(isCorrect(n, { kind: 'number', raw: '15' })).toBe(false);
    expect(isCorrect(n, RIGHT)).toBe(false);
  });
});

describe('gradeExam', () => {
  const exam = (points: (2 | 3 | 4 | 5)[], wrong: number[]) =>
    gradeExam(points.map((p, i) => ({ question: choice(`Q${i}`, 'a', 'a.1', p), answer: wrong.includes(i) ? WRONG : RIGHT })));

  it('besteht mit genau 10 Fehlerpunkten', () => {
    const g = exam([5, 3, 2, 4, 4], [0, 1, 2]);
    expect(g.errorPoints).toBe(10);
    expect(g.passed).toBe(true);
  });
  it('fällt mit 11 Fehlerpunkten durch', () => {
    const g = exam([5, 4, 2, 3], [0, 1, 2]);
    expect(g.errorPoints).toBe(11);
    expect(g.failReason).toBe('too_many_points');
  });
  it('fällt mit zwei falschen 5-Punkte-Fragen durch, obwohl nur 10 Punkte', () => {
    const g = exam([5, 5, 2], [0, 1]);
    expect(g.errorPoints).toBe(10);
    expect(g.passed).toBe(false);
    expect(g.failReason).toBe('two_five_point_errors');
  });
  it('wertet unbeantwortete Fragen als falsch', () => {
    const g = gradeExam([{ question: choice('Q', 'a', 'a.1', 4), answer: null }]);
    expect(g.errorPoints).toBe(4);
    expect(g.scorePct).toBe(0);
  });
});
