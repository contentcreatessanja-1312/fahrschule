import { describe, expect, it } from 'vitest';
import { buildExam, seededRng } from '@fahrschule/core';
import { bank, signSvg, validateBank } from '../src/index';

describe('Fragenbank', () => {
  it('ist redaktionell konsistent', () => {
    expect(validateBank(bank)).toEqual([]);
  });

  it('deckt alle Themen und Lernziele ab', () => {
    expect(bank.topics).toHaveLength(9);
    for (const t of bank.topics) expect(bank.questions.some((q) => q.topic === t.id)).toBe(true);
    expect(bank.objectives.length).toBeGreaterThanOrEqual(50);
  });

  it('enthält Bild-, Situations- und Zahlenfragen', () => {
    expect(bank.questions.some((q) => q.media?.kind === 'sign')).toBe(true);
    expect(bank.questions.some((q) => q.media?.kind === 'scene')).toBe(true);
    expect(bank.questions.some((q) => q.format === 'number')).toBe(true);
  });

  it('erlaubt viele verschiedene Simulationen', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const exam = buildExam(bank, seededRng(seed));
      expect(exam).toHaveLength(30);
      expect(new Set(exam.map((q) => q.id)).size).toBe(30);
    }
  });

  it('enthält einige, aber wenige Fragen, bei denen alles richtig ist', () => {
    const all = bank.questions.filter((q) => q.format === 'choice' && q.options.every((o) => o.correct));
    expect(all.length).toBeGreaterThan(0);
  });

  it('findet Fehler in einer kaputten Bank', () => {
    const q = bank.questions[0];
    if (q?.format !== 'choice') throw new Error('Testannahme');
    const broken = { ...bank, questions: [...bank.questions, { ...q, options: q.options.map((o) => ({ ...o, correct: false })), sources: [] }] };
    const msgs = validateBank(broken).map((i) => i.message);
    expect(msgs).toContain('ID doppelt');
    expect(msgs).toContain('keine richtige Antwort');
    expect(msgs).toContain('keine Quelle');
  });
});

describe('Verkehrszeichen', () => {
  it('gibt es für jedes Zeichen, das eine Frage verwendet', () => {
    for (const q of bank.questions) if (q.media?.kind === 'sign') expect(signSvg(q.media.code), q.id).toMatch(/^<svg /);
  });
});
