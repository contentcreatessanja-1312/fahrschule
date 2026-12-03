import { describe, expect, it } from 'vitest';
import { levelInfo, newStreak, registerActiveDay, xpForLevel } from '../src/gamification/progression';
import { ITEM } from '../src/gamification/shop';
import { consume, credit, equip, newWallet, purchase } from '../src/gamification/wallet';

describe('Wallet und Shop', () => {
  const rich = () => credit(newWallet(), [{ reason: 'correct_answer', coins: 500, xp: 0 }], 1);

  it('bucht Belohnungen ins Protokoll', () => {
    const w = credit(newWallet(), [{ reason: 'correct_answer', coins: 2, xp: 10 }, { reason: 'wrong_answer', coins: 0, xp: 2 }], 5);
    expect(w.balance).toBe(2);
    expect(w.ledger).toEqual([{ at: 5, amount: 2, reason: 'correct_answer' }]);
  });

  it('kauft, verhindert Doppelkauf und prüft Level und Guthaben', () => {
    const r = purchase(rich(), 'avatar_fuchs', 1, 2);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.wallet.balance).toBe(420);
    expect(purchase(r.wallet, 'avatar_fuchs', 1, 3)).toEqual({ ok: false, error: 'already_owned' });
    expect(purchase(r.wallet, 'avatar_roboter', 2, 3)).toEqual({ ok: false, error: 'level_too_low' });
    expect(purchase(newWallet(), 'avatar_eule', 1, 3)).toEqual({ ok: false, error: 'insufficient_coins' });
    expect(purchase(r.wallet, 'gibt_es_nicht', 9, 3)).toEqual({ ok: false, error: 'unknown_item' });
    expect(equip(r.wallet, 'avatar_fuchs')?.equipped.avatar).toBe('avatar_fuchs');
    expect(equip(r.wallet, 'avatar_eule')).toBeNull();
  });

  it('begrenzt Verbrauchsartikel und verbraucht sie', () => {
    let w = rich();
    for (let i = 0; i < 2; i++) {
      const r = purchase(w, ITEM.streakFreeze, 1, i);
      if (!r.ok) throw new Error(r.error);
      w = r.wallet;
    }
    expect(purchase(w, ITEM.streakFreeze, 1, 9)).toEqual({ ok: false, error: 'stack_full' });
    w = consume(w, ITEM.streakFreeze)!;
    expect(w.inventory[ITEM.streakFreeze]).toBe(1);
    expect(consume(newWallet(), ITEM.joker5050)).toBeNull();
  });
});

describe('Level', () => {
  it('folgt der Kurve 50·L·(L−1)', () => {
    expect(xpForLevel(2)).toBe(100);
    expect(levelInfo(0).level).toBe(1);
    expect(levelInfo(99).level).toBe(1);
    expect(levelInfo(100).level).toBe(2);
    expect(levelInfo(1000).level).toBe(5);
    expect(levelInfo(150).progress).toBeCloseTo(0.25);
  });
});

describe('Serie', () => {
  it('zählt Folgetage, setzt nach Lücke zurück und überbrückt mit Streak-Schutz', () => {
    let s = newStreak();
    s = registerActiveDay(s, 10, 0).streak;
    s = registerActiveDay(s, 11, 0).streak;
    expect(registerActiveDay(s, 11, 0).counted).toBe(false);
    expect(s.current).toBe(2);
    const gap = registerActiveDay(s, 14, 1);
    expect(gap.streak.current).toBe(1); // zwei verpasste Tage, nur ein Schutz
    expect(gap.freezesUsed).toBe(0);
    const saved = registerActiveDay(s, 13, 1);
    expect(saved.streak.current).toBe(3);
    expect(saved.freezesUsed).toBe(1);
    expect(saved.streak.best).toBe(3);
  });
});
