import type { Answer, ChoiceQuestion, NumberQuestion, Points, QuestionBank } from '../src/model';

/** Kleine, synthetische Fragenbank für Tests: 2 Grundstoff-Themen (je 20) und 1 Zusatzstoff-Thema (15). */
export function choice(id: string, topic: string, objective: string, points: Points = 3, extra: Partial<ChoiceQuestion> = {}): ChoiceQuestion {
  return {
    id, rev: 1, topic, objectives: [objective], part: topic === 'z' ? 'zusatz_b' : 'grundstoff', points, difficulty: 2,
    stem: `Frage ${id}`, explanation: 'Erklärung zur Frage, lang genug.', sources: [{ law: 'StVO', ref: '§ 1' }],
    format: 'choice',
    options: [
      { id: 'a', text: 'richtig 1', correct: true },
      { id: 'b', text: 'richtig 2', correct: true },
      { id: 'c', text: 'falsch 1', correct: false },
      { id: 'd', text: 'falsch 2', correct: false }
    ],
    ...extra
  };
}

export function number(id: string, value: number, unit = 'm'): NumberQuestion {
  return {
    id, rev: 1, topic: 'a', objectives: ['a.1'], part: 'grundstoff', points: 3, difficulty: 3,
    stem: `Zahl ${id}`, explanation: 'Erklärung zur Zahlenfrage.', sources: [{ law: 'Fachwissen', ref: 'Physik' }],
    format: 'number', answer: { value, unit }
  };
}

export function makeBank(): QuestionBank {
  const qs = [
    ...Array.from({ length: 20 }, (_, i) => choice(`A-${i}`, 'a', i < 10 ? 'a.1' : 'a.2', ((i % 4) + 2) as Points, i % 5 === 0 ? { media: { kind: 'sign', code: 'z205' } } : {})),
    ...Array.from({ length: 20 }, (_, i) => choice(`B-${i}`, 'b', i < 10 ? 'b.1' : 'b.2')),
    ...Array.from({ length: 15 }, (_, i) => choice(`Z-${i}`, 'z', 'z.1'))
  ];
  return {
    version: 'test', legalStatus: '2026-12-01',
    topics: [
      { id: 'a', name: 'Thema A', part: 'grundstoff', officialArea: 'A', description: '' },
      { id: 'b', name: 'Thema B', part: 'grundstoff', officialArea: 'B', description: '' },
      { id: 'z', name: 'Zusatz', part: 'zusatz_b', officialArea: 'Z', description: '' }
    ],
    objectives: [
      { id: 'a.1', topic: 'a', title: 'Ziel A1' }, { id: 'a.2', topic: 'a', title: 'Ziel A2' },
      { id: 'b.1', topic: 'b', title: 'Ziel B1' }, { id: 'b.2', topic: 'b', title: 'Ziel B2' },
      { id: 'z.1', topic: 'z', title: 'Ziel Z1' }
    ],
    questions: qs
  };
}

export const RIGHT: Answer = { kind: 'choice', selected: ['a', 'b'] };
export const WRONG: Answer = { kind: 'choice', selected: ['a'] };
