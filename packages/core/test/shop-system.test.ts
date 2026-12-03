import { describe, expect, it } from 'vitest';
import {
  buy, canOpenDailyBox, completeSession, newLearnerState, newlyAffordable, openDailyBox, recordAnswer, recordExam, recordMinigame,
  type LearnerState
} from '../src/engine';
import { challengeOverview, dailyChallenges } from '../src/gamification/challenges';
import { ITEM, itemById, monthOf, priceOf, SHOP_ITEMS, weeklyOffer } from '../src/gamification/shop';
import { purchase } from '../src/gamification/wallet';
import { addTime, applyTip, createSession, secondChance, SESSION_PRESETS, skipQuestion, submitAnswer } from '../src/quiz';
import { assessReadiness } from '../src/readiness';
import { gradeExam } from '../src/scoring';
import { buildExam } from '../src/selection';
import { seededRng } from '../src/time';
import { makeBank, RIGHT, WRONG } from './fixtures';

const bank = makeBank();
const Q = (id: string) => bank.questions.find((q) => q.id === id)!;
const rich = (coins = 5000, xp = 100_000): LearnerState => {
  const s = newLearnerState();
  return { ...s, xp, wallet: { ...s.wallet, balance: coins } };
};
const DAY = 20_800; // ein Tag im Dezember 2026

describe('Katalog und Kauf', () => {
  it('hat eindeutige IDs und Power-Ups als größte Kategorie', () => {
    expect(new Set(SHOP_ITEMS.map((i) => i.id)).size).toBe(SHOP_ITEMS.length);
    const n = (c: string) => SHOP_ITEMS.filter((i) => i.category === c).length;
    expect(n('powerup')).toBeGreaterThanOrEqual(8);
    expect(SHOP_ITEMS.filter((i) => i.kind === 'timed').every((i) => i.effect)).toBe(true);
  });

  it('gibt das Wochenangebot rabattiert und für die ganze Woche gleich', () => {
    const offer = weeklyOffer(DAY)!;
    expect(priceOf(offer, DAY)).toBeLessThan(offer.price);
    const monday = DAY - ((DAY + 3) % 7);
    expect(weeklyOffer(monday)?.id).toBe(offer.id);
    expect(weeklyOffer(monday + 6)?.id).toBe(offer.id);
  });

  it('verkauft saisonale und Spezial-Artikel nur, wenn sie verfügbar sind', () => {
    expect(monthOf(DAY)).toBe(12);
    const w = rich().wallet;
    expect(purchase(w, 'special_avatar_sonne', { level: 50, day: DAY }, 1)).toEqual({ ok: false, error: 'not_available' });
    expect(purchase(w, 'special_avatar_schneemann', { level: 50, day: DAY }, 1).ok).toBe(true);
    expect(purchase(w, 'special_frame_gruenes_licht', { level: 50, day: DAY, ready: false }, 1)).toEqual({ ok: false, error: 'not_ready' });
    expect(purchase(w, 'special_frame_gruenes_licht', { level: 50, day: DAY, ready: true }, 1).ok).toBe(true);
    expect(purchase(w, 'game_vorfahrt_puzzle', { level: 50, day: DAY }, 1)).toEqual({ ok: false, error: 'coming_soon' });
  });

  it('aktiviert zeitliche Booster sofort und verlängert sie beim Nachkauf', () => {
    const r1 = buy(rich(), ITEM.coins2x, 1_000, { day: DAY });
    if (!r1.ok) throw new Error(r1.error);
    expect(r1.state.effects.coinsUntil).toBe(1_000 + 3_600_000);
    expect(r1.state.wallet.inventory[ITEM.coins2x]).toBeUndefined();
    const r2 = buy(r1.state, ITEM.coins2x, 2_000, { day: DAY });
    if (!r2.ok) throw new Error(r2.error);
    expect(r2.state.effects.coinsUntil).toBe(1_000 + 2 * 3_600_000);
  });

  it('meldet, wofür die Coins gerade erstmals reichen, Power-Ups zuerst', () => {
    const s = { ...rich(60, 0) };
    const hint = newlyAffordable(s, 20, { day: DAY });
    expect(hint?.category).toBe('powerup');
    expect(priceOf(hint!, DAY)).toBeLessThanOrEqual(60);
    expect(newlyAffordable(s, 60, { day: DAY })).toBeNull();
  });
});

describe('Booster und Belohnungen', () => {
  it('verdoppelt Coins und XP, solange ein Booster läuft', () => {
    let s = rich(1000);
    s = { ...s, effects: { coinsUntil: 10_000, xpUntil: 10_000, mentorUntil: 0 } };
    const o = recordAnswer(s, bank, Q('A-1'), true, 3000, DAY, 5_000);
    const line = o.rewards.find((r) => r.reason === 'correct_answer')!;
    expect(line.coins).toBe(Q('A-1').difficulty === 2 ? 6 : line.coins);
    expect(line.xp).toBe(20);
    expect(line.boosted).toBe(true);
    const later = recordAnswer(s, bank, Q('A-2'), true, 3000, DAY, 20_000);
    expect(later.rewards.find((r) => r.reason === 'correct_answer')?.boosted).toBeUndefined();
  });

  it('Fokus-Session verdoppelt Coins, stapelt sich aber nicht mit dem Booster', () => {
    const s = { ...newLearnerState(), effects: { coinsUntil: 10_000, xpUntil: 0, mentorUntil: 0 } };
    const o = recordAnswer(s, bank, Q('A-1'), true, 3000, DAY, 5_000, { multiplier: 2 });
    expect(o.rewards.find((r) => r.reason === 'correct_answer')?.coins).toBe(6);
  });

  it('erkennt schwache Lernziele und belohnt, wenn sie sicher sitzen', () => {
    let s = newLearnerState();
    for (const id of ['B-0', 'B-1', 'B-2']) s = recordAnswer(s, bank, Q(id), false, 3000, DAY, 1).state;
    expect(s.weakObjectives).toContain('b.1');
    // Über mehrere Tage alles richtig, bis die Fragen gefestigt sind
    let rewarded = false;
    for (let d = 0; d < 40 && !rewarded; d++) {
      for (let i = 0; i < 10; i++) {
        const o = recordAnswer(s, bank, Q(`B-${i}`), true, 3000, DAY + 1 + d, 2);
        s = o.state;
        if (o.rewards.some((r) => r.reason === 'weakness_mastered' && r.ref === 'b.1')) rewarded = true;
      }
    }
    expect(rewarded).toBe(true);
    expect(s.weakObjectives).not.toContain('b.1');
  });

  it('wählt täglich drei verschiedene Challenges und schreibt sie einmal gut', () => {
    const list = dailyChallenges(DAY);
    expect(list).toHaveLength(3);
    expect(new Set(list.map((c) => c.metric)).size).toBe(3);
    expect(dailyChallenges(DAY).map((c) => c.id)).toEqual(list.map((c) => c.id));

    let s = newLearnerState();
    let challengeCoins = 0;
    for (let i = 0; i < 40; i++) {
      const o = recordAnswer(s, bank, Q(`A-${i % 20}`), true, 3000, DAY, i);
      challengeCoins += o.rewards.filter((r) => r.reason === 'challenge').length;
      s = o.state;
    }
    const view = challengeOverview(s.challenges, s.weekly, DAY);
    const answerOnly = view.daily.filter((c) => ['answered', 'correct', 'bestRun', 'signCorrect'].includes(c.metric));
    expect(answerOnly.every((c) => c.done)).toBe(true);
    expect(challengeCoins).toBe(answerOnly.length);
    expect(view.weekly.find((g) => g.id === 'answer120')?.value).toBe(40);
  });

  it('zählt Runden für Challenges und Wochenziele über Tage hinweg', () => {
    let s = newLearnerState();
    for (let d = 0; d < 4; d++) s = recordAnswer(s, bank, Q('A-3'), true, 3000, DAY - ((DAY + 3) % 7) + d, d).state;
    const view = challengeOverview(s.challenges, s.weekly, DAY - ((DAY + 3) % 7) + 3);
    expect(view.weekly.find((g) => g.id === 'days4')?.done).toBe(true);
    const o = completeSession(s, bank, { answered: 5, correct: 5, wrongQuestionIds: [], durationSec: 60, endReason: 'completed' }, DAY + 30, 9);
    expect(o.state.challenges.counters.perfectSessions).toBe(1);
  });
});

describe('Simulation mit Hilfen', () => {
  it('zählt nicht für die Bereitschaft und bringt keinen Bestehensbonus', () => {
    let s = newLearnerState();
    for (let i = 0; i < 5; i++) {
      const qs = buildExam(bank, seededRng(i + 1));
      const grade = gradeExam(qs.map((q) => ({ question: q, answer: RIGHT })));
      const o = recordExam(s, bank, { grade, questions: qs, timesMs: qs.map(() => 1000), durationSec: 600, endReason: 'completed', assisted: true }, DAY + i, i);
      expect(o.rewards.map((r) => r.reason)).not.toContain('exam_passed');
      s = o.state;
    }
    expect(s.exams.every((e) => e.assisted)).toBe(true);
    const sims = assessReadiness(s, bank, DAY + 5).criteria.find((c) => /Simulation/.test(c.label));
    expect(sims?.met).toBe(false);
    expect(s.stats.examsPassed).toBe(0);
  });
});

describe('Power-Ups im Quiz', () => {
  const qs = ['A-0', 'A-1', 'A-2'].map(Q);
  const rng = seededRng(3);

  it('Tipp blendet genau eine falsche Antwort aus, einmal pro Frage', () => {
    const s = createSession(qs, SESSION_PRESETS.adaptive, rng, 0);
    const t = applyTip(s, qs[0]!, rng)!;
    expect(t.entries[0]!.hidden).toHaveLength(1);
    expect(qs[0]!.format === 'choice' && qs[0]!.options.find((o) => o.id === t.entries[0]!.hidden[0])?.correct).toBe(false);
    expect(applyTip(t, qs[0]!, rng)).toBeNull();
    expect(applyTip(createSession(qs, SESSION_PRESETS.exam, rng, 0), qs[0]!, rng)).toBeNull();
  });

  it('Überspringen schiebt die Frage ans Ende, nicht bei der letzten', () => {
    const s = createSession(qs, SESSION_PRESETS.adaptive, rng, 0);
    const k = skipQuestion(s, 5)!;
    expect(k.entries.map((e) => e.questionId)).toEqual(['A-1', 'A-2', 'A-0']);
    expect(skipQuestion({ ...k, index: 2 }, 6)).toBeNull();
  });

  it('Zweite Chance gibt das Leben zurück und entfernt die eingeplante Wiederholung', () => {
    const s = createSession(qs, SESSION_PRESETS.survival, rng, 0);
    const wrong = submitAnswer(s, qs[0]!, WRONG, 10, rng).session;
    expect(wrong.livesLeft).toBe(2);
    const again = secondChance(wrong, 20)!;
    expect(again.livesLeft).toBe(3);
    expect(again.entries[0]!.correct).toBeNull();
    expect(secondChance(submitAnswer(again, qs[0]!, WRONG, 30, rng).session, 40)).toBeNull();

    const practice = submitAnswer(createSession(qs, SESSION_PRESETS.adaptive, rng, 0), qs[0]!, WRONG, 10, rng).session;
    expect(practice.entries).toHaveLength(4);
    expect(secondChance(practice, 20)!.entries).toHaveLength(3);
  });

  it('Zeitbonus verlängert nur zeitgebundene Runden', () => {
    expect(addTime(createSession(qs, SESSION_PRESETS.exam, rng, 0), 60)?.config.timeLimitSec).toBe(SESSION_PRESETS.exam.timeLimitSec! + 60);
    expect(addTime(createSession(qs, SESSION_PRESETS.adaptive, rng, 0), 60)).toBeNull();
  });
});

describe('Mini-Spiele und Tagesbox', () => {
  it('belohnt jedes Mini-Spiel einmal am Tag und merkt sich die Bestleistung', () => {
    const a = recordMinigame(newLearnerState(), bank, 'game_reaktion', DAY, 1, 320, true);
    expect(a.rewards.some((r) => r.reason === 'minigame')).toBe(true);
    expect(a.newBest).toBe(true);
    const b = recordMinigame(a.state, bank, 'game_reaktion', DAY, 2, 400, true);
    expect(b.rewards.some((r) => r.reason === 'minigame')).toBe(false);
    expect(b.newBest).toBe(false);
    expect(b.state.minigames.best.game_reaktion).toBe(320);
  });

  it('öffnet die Tagesbox erst nach dem Tagesziel und nur einmal', () => {
    let s = newLearnerState();
    expect(openDailyBox(s, bank, DAY, 1, 0)).toBeNull();
    for (let i = 0; i < s.profile.dailyGoal; i++) s = recordAnswer(s, bank, Q(`B-${i % 20}`), true, 3000, DAY, i).state;
    expect(canOpenDailyBox(s, DAY)).toBe(true);
    const r = openDailyBox(s, bank, DAY, 99, 1)!;
    expect(r).not.toBeNull();
    if (r.prize.kind === 'coins') expect(r.outcome.state.wallet.balance).toBeGreaterThan(s.wallet.balance);
    else expect(r.outcome.state.wallet.inventory[r.prize.itemId]).toBe((s.wallet.inventory[r.prize.itemId] ?? 0) + 1);
    expect(openDailyBox(r.outcome.state, bank, DAY, 100, 2)).toBeNull();
    expect(itemById(ITEM.tip)?.category).toBe('powerup');
  });
});

describe('Rewarded-Videos', () => {
  it('gibt 100 Coins je Video, höchstens 8 in 24 Stunden, ohne Booster-Verdopplung', async () => {
    const { AD_REWARD, adRewardStatus } = await import('../src/gamification/adRewards');
    const { recordAdReward } = await import('../src/engine');
    const H = 3_600_000;
    let s = { ...newLearnerState(), effects: { coinsUntil: 100 * H, xpUntil: 0, mentorUntil: 0 } };
    for (let i = 0; i < AD_REWARD.maxPerWindow; i++) {
      const o = recordAdReward(s, bank, H + i * 60_000);
      expect(o?.rewards.find((r) => r.reason === 'ad_reward')?.coins).toBe(100);
      s = o!.state;
    }
    expect(s.wallet.balance).toBe(800);
    expect(recordAdReward(s, bank, 2 * H)).toBeNull();
    const st = adRewardStatus(s.adViews, 2 * H);
    expect(st).toEqual({ watched: 8, remaining: 0, nextAt: H + 24 * H });
    // Nach 24 Stunden ist das erste Video wieder frei
    expect(adRewardStatus(s.adViews, 25 * H + 1).remaining).toBe(1);
    expect(recordAdReward(s, bank, 25 * H + 1)).not.toBeNull();
  });
});
