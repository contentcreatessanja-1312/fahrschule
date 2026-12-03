import { describe, expect, it } from 'vitest';
import {
  attestOfficialCatalog, buy, completeSession, deserializeState, newLearnerState, recordAnswer, recordExam, serializeState,
  type LearnerState
} from '../src/engine';
import { ITEM } from '../src/gamification/shop';
import { correctCoins } from '../src/gamification/rewards';
import { assessReadiness, compareExam } from '../src/readiness';
import { gradeExam } from '../src/scoring';
import { buildExam } from '../src/selection';
import { seededRng } from '../src/time';
import { makeBank, RIGHT, WRONG } from './fixtures';

const bank = makeBank();
const Q = (id: string) => bank.questions.find((q) => q.id === id)!;

describe('Belohnungen ohne Farming', () => {
  it('gibt Coins für eine Frage höchstens einmal pro Tag', () => {
    let s = newLearnerState();
    const first = recordAnswer(s, bank, Q('A-0'), true, 3000, 100, 1);
    expect(first.rewards.find((r) => r.reason === 'correct_answer')?.coins).toBe(correctCoins(Q('A-0').difficulty));
    s = first.state;
    const again = recordAnswer(s, bank, Q('A-0'), true, 3000, 100, 2);
    expect(again.rewards.map((r) => r.reason)).toContain('repeat_same_day');
    expect(again.rewards.find((r) => r.reason === 'correct_answer')).toBeUndefined();
    const nextDay = recordAnswer(again.state, bank, Q('A-0'), true, 3000, 101, 3);
    expect(nextDay.rewards.map((r) => r.reason)).toEqual(expect.arrayContaining(['correct_answer', 'question_mastered']));
  });

  it('bestraft Fehler nie mit Coin-Abzug', () => {
    const o = recordAnswer(newLearnerState(), bank, Q('A-0'), false, 3000, 100, 1);
    expect(o.state.wallet.balance).toBe(0);
    expect(o.state.xp).toBe(2);
    expect(o.rewards.every((r) => r.coins >= 0)).toBe(true);
  });

  it('feiert erstes Abzeichen, Tagesziel, Serie und Level-Aufstieg', () => {
    let s: LearnerState = { ...newLearnerState(), profile: { ...newLearnerState().profile, dailyGoal: 10 } };
    const reasons: string[] = [];
    for (let i = 0; i < 10; i++) {
      const o = recordAnswer(s, bank, Q(`B-${i}`), true, 2000, 50, i);
      reasons.push(...o.rewards.map((r) => r.reason));
      s = o.state;
    }
    expect(reasons).toEqual(expect.arrayContaining(['achievement', 'daily_goal', 'level_up']));
    expect(s.achievements.erste_antwort).toBeDefined();
    expect(s.streak.current).toBe(1);
    expect(reasons.filter((r) => r === 'daily_goal')).toHaveLength(1);
    expect(s.wallet.balance).toBe(s.wallet.ledger.reduce((sum, e) => sum + e.amount, 0));
  });

  it('nutzt Streak-Schutz automatisch', () => {
    let s = newLearnerState();
    for (let i = 0; i < 5; i++) s = recordAnswer(s, bank, Q(`A-${i}`), true, 1000, 10, i).state;
    s = { ...s, wallet: { ...s.wallet, balance: 500 } };
    const b = buy(s, ITEM.streakFreeze, 99);
    if (!b.ok) throw new Error(b.error);
    s = b.state;
    let freezes = 0;
    for (let i = 5; i < 10; i++) {
      const o = recordAnswer(s, bank, Q(`A-${i}`), true, 1000, 12, i);
      freezes += o.freezesUsed;
      s = o.state;
    }
    expect(freezes).toBe(1);
    expect(s.streak.current).toBe(2);
    expect(s.wallet.inventory[ITEM.streakFreeze]).toBe(0);
  });

  it('belohnt Runden erst ab fünf Antworten und fehlerfreie mit Bonus', () => {
    const base = { wrongQuestionIds: [], durationSec: 60, endReason: 'completed' as const };
    expect(completeSession(newLearnerState(), bank, { ...base, answered: 4, correct: 4 }, 1, 1).rewards).toEqual([]);
    const o = completeSession(newLearnerState(), bank, { ...base, answered: 5, correct: 5 }, 1, 1);
    expect(o.rewards.map((r) => r.reason).filter((r) => r !== 'challenge' && r !== 'all_challenges')).toEqual(['session_completed', 'perfect_session']);
  });
});

function takeExam(s: LearnerState, day: number, wrongCount: number, seed: number) {
  const qs = buildExam(bank, seededRng(seed));
  const answers = qs.map((_, i) => (i < wrongCount ? WRONG : RIGHT));
  const grade = gradeExam(qs.map((q, i) => ({ question: q, answer: answers[i] })));
  return recordExam(s, bank, { grade, questions: qs, timesMs: qs.map(() => 20_000), durationSec: 900, endReason: 'completed' }, day, day * 1000);
}

describe('Simulationen', () => {
  it('speichert Ergebnis, aktualisiert Lernstand und begrenzt Belohnungen pro Tag', () => {
    let s = newLearnerState();
    const rewardsPerExam: number[] = [];
    for (let i = 0; i < 4; i++) {
      const o = takeExam(s, 20, 0, i);
      rewardsPerExam.push(o.rewards.filter((r) => r.reason.startsWith('exam_')).length);
      s = o.state;
    }
    expect(rewardsPerExam).toEqual([3, 3, 3, 0]);
    expect(s.exams).toHaveLength(4);
    expect(s.stats.perfectExams).toBe(4);
    expect(Object.keys(s.progress).length).toBeGreaterThan(30);
    expect(s.achievements.fehlerfrei).toBeDefined();
  });

  it('vergleicht mit früheren Versuchen', () => {
    let s = newLearnerState();
    s = takeExam(s, 1, 4, 1).state;
    s = takeExam(s, 2, 2, 2).state;
    const c = compareExam(s.exams)!;
    expect(c.attempt).toBe(2);
    expect(c.vsPrevious).toBeLessThan(0);
    expect(c.personalBest).toBe(true);
  });
});

describe('Bereitschafts-Check', () => {
  it('gibt am Anfang kein grünes Licht und empfiehlt konkrete Schritte', () => {
    const r = assessReadiness(newLearnerState(), bank, 1);
    expect(r.status).toBe('not_ready');
    expect(r.score).toBeLessThan(0.5);
    expect(r.recommendations.map((x) => x.action.mode)).toEqual(expect.arrayContaining(['unseen', 'exam', 'official_catalog']));
  });

  it('gibt grünes Licht erst, wenn alle Kriterien erfüllt sind', () => {
    let s = newLearnerState();
    // Alle Fragen an zwei Tagen richtig: bearbeitet und gefestigt
    for (const day of [1, 2]) for (const q of bank.questions) s = recordAnswer(s, bank, q, true, 3000, day, day).state;
    for (let i = 0; i < 5; i++) s = takeExam(s, 3 + i, 0, i).state;
    expect(assessReadiness(s, bank, 7).status).toBe('almost'); // amtlicher Katalog fehlt noch
    s = attestOfficialCatalog(s, 7);
    const ready = assessReadiness(s, bank, 7);
    expect(ready.criteria.filter((c) => !c.met)).toEqual([]);
    expect(ready.status).toBe('ready');
    expect(ready.score).toBe(1);
    expect(assessReadiness(s, bank, 20).criteria.find((c) => c.id === 'fresh')?.met).toBe(false);
  });

  it('nennt das schwache Lernziel beim Namen', () => {
    let s = newLearnerState();
    for (let i = 10; i < 14; i++) s = recordAnswer(s, bank, Q(`B-${i}`), false, 3000, 5, i).state;
    const r = assessReadiness(s, bank, 5);
    expect(r.recommendations[0]).toEqual({ text: expect.stringContaining('Ziel B2'), action: { mode: 'objective', objective: 'b.2' } });
  });

  it('rechnet das Lerntempo bis zum Prüfungstermin aus', () => {
    const s = { ...newLearnerState(), profile: { ...newLearnerState().profile, examDate: '1970-01-13' } };
    const r = assessReadiness(s, bank, 2);
    expect(r.daysUntilExam).toBe(10);
    expect(r.suggestedDailyNew).toBe(Math.ceil(55 / 8));
  });
});

describe('Speichern', () => {
  it('übersteht Speichern und Laden und ergänzt fehlende Felder', () => {
    const s = recordAnswer(newLearnerState(), bank, Q('A-1'), true, 1000, 3, 3).state;
    expect(deserializeState(serializeState(s))).toEqual(s);
    const old = JSON.parse(serializeState(s));
    delete old.stats.perfectExams;
    delete old.daily;
    const loaded = deserializeState(JSON.stringify(old))!;
    expect(loaded.stats.perfectExams).toBe(0);
    expect(loaded.daily.rewardedExams).toBe(0);
  });
  it('liefert null bei kaputten oder zu neuen Daten', () => {
    expect(deserializeState('{kaputt')).toBeNull();
    expect(deserializeState('42')).toBeNull();
    expect(deserializeState(JSON.stringify({ schema: 999 }))).toBeNull();
  });
});
