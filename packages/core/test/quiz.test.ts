import { describe, expect, it } from 'vitest';
import { addLife, revive, applyFiftyFifty, checkTime, createSession, currentEntry, next, SESSION_PRESETS, setAnswer, submitAnswer, summarize } from '../src/quiz';
import { seededRng } from '../src/time';
import { choice, RIGHT, WRONG } from './fixtures';

const qs = Array.from({ length: 6 }, (_, i) => choice(`Q${i}`, 'a', 'a.1'));
const byId = new Map(qs.map((q) => [q.id, q]));
const cur = (s: ReturnType<typeof createSession>) => byId.get(currentEntry(s).questionId)!;

describe('Quiz-Sitzung', () => {
  it('mischt die Antwortreihenfolge je Frage', () => {
    const s = createSession(qs, SESSION_PRESETS.adaptive, seededRng(1), 0);
    const orders = new Set(s.entries.map((e) => e.optionOrder.join('')));
    expect(orders.size).toBeGreaterThan(1);
  });

  it('stellt eine falsche Frage später in derselben Runde noch einmal, aber nur einmal', () => {
    const rng = seededRng(2);
    let s = createSession(qs, SESSION_PRESETS.adaptive, rng, 0);
    const r = submitAnswer(s, cur(s), WRONG, 1000, rng);
    expect(r.correct).toBe(false);
    s = r.session;
    expect(s.entries).toHaveLength(7);
    expect(s.entries[4]?.questionId).toBe('Q0');
    expect(s.entries[4]?.isRepeat).toBe(true);
    // Wiederholung erneut falsch: kein drittes Mal
    s = next(s, 1000);
    for (let i = 0; i < 3; i++) s = next(submitAnswer(s, cur(s), RIGHT, 2000, rng).session, 2000);
    expect(currentEntry(s).isRepeat).toBe(true);
    s = submitAnswer(s, cur(s), WRONG, 3000, rng).session;
    expect(s.entries).toHaveLength(7);
    const sum = summarize(s);
    expect(sum.answered).toBe(5);
    expect(sum.wrongQuestionIds).toEqual(['Q0']);
  });

  it('beendet den Überlebensmodus, wenn keine Leben mehr da sind; Extra-Leben hilft', () => {
    const rng = seededRng(3);
    let s = createSession(qs, SESSION_PRESETS.survival, rng, 0);
    s = addLife(s)!;
    expect(s.livesLeft).toBe(4);
    for (let i = 0; i < 4; i++) {
      s = submitAnswer(s, cur(s), WRONG, 0, rng).session;
      if (s.finishedAt === null) s = next(s, 0);
    }
    expect(s.endReason).toBe('out_of_lives');
    const again = revive(s, 1)!;
    expect(again.finishedAt).toBeNull();
    expect(again.livesLeft).toBe(1);
    expect(again.index).toBe(s.index + 1);
    expect(revive(again, 1)).toBeNull();
  });

  it('Prüfung: Antworten ändern, frei navigieren, Zeitlimit', () => {
    let s = createSession(qs, SESSION_PRESETS.exam, seededRng(4), 0);
    expect(() => submitAnswer(s, cur(s), RIGHT, 0, seededRng(1))).toThrow();
    s = setAnswer(s, 0, WRONG, 10_000);
    s = setAnswer(s, 0, RIGHT, 12_000);
    expect(s.entries[0]?.answer).toEqual(RIGHT);
    expect(s.entries[0]?.correct).toBeNull(); // keine Auflösung vor Abgabe
    expect(checkTime(s, 44 * 60_000).finishedAt).toBeNull();
    expect(checkTime(s, 45 * 60_000).endReason).toBe('time_up');
  });

  it('50:50-Joker lässt immer eine falsche Antwort stehen und ist in der Prüfung gesperrt', () => {
    const s = createSession(qs, SESSION_PRESETS.adaptive, seededRng(5), 0);
    const j = applyFiftyFifty(s, cur(s), seededRng(6))!;
    const hidden = currentEntry(j).hidden;
    expect(hidden).toHaveLength(1);
    expect(['c', 'd']).toContain(hidden[0]);
    expect(applyFiftyFifty(j, cur(j), seededRng(6))).toBeNull(); // nur einmal pro Frage
    const exam = createSession(qs, SESSION_PRESETS.exam, seededRng(5), 0);
    expect(applyFiftyFifty(exam, cur(exam), seededRng(6))).toBeNull();
    const oneWrong = choice('W', 'a', 'a.1', 3, { options: [{ id: 'a', text: 'x', correct: true }, { id: 'b', text: 'y', correct: false }] });
    const s2 = createSession([oneWrong], SESSION_PRESETS.adaptive, seededRng(7), 0);
    expect(applyFiftyFifty(s2, oneWrong, seededRng(8))).toBeNull();
  });
});
