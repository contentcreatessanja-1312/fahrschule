import type { RewardLine, RewardReason } from './rewards';
import { SHOP_ITEMS, type ShopItem, type CosmeticSlot } from './shop';

/**
 * Coin-Konto mit Buchungsprotokoll (Ledger). Der Kontostand ist die Summe aller Buchungen;
 * das Protokoll macht Belohnungen nachvollziehbar (Support, spätere Server-Prüfung).
 *
 * Coins sind ausschließlich erspielbar und nicht für echtes Geld kaufbar
 * (Entscheidung in docs/ARCHITEKTUR.md, Abschnitt Monetarisierung).
 */
export interface LedgerEntry {
  at: number;
  amount: number;
  reason: RewardReason | 'purchase';
  ref?: string;
}

export interface Wallet {
  balance: number;
  lifetimeEarned: number;
  /** Neueste zuletzt; auf LEDGER_LIMIT Einträge gekürzt. */
  ledger: LedgerEntry[];
  /** Besitz: dauerhafte Artikel mit 1, Verbrauchsartikel mit Anzahl. */
  inventory: Record<string, number>;
  equipped: Partial<Record<CosmeticSlot, string>>;
}

export const LEDGER_LIMIT = 500;

export function newWallet(): Wallet {
  return { balance: 0, lifetimeEarned: 0, ledger: [], inventory: {}, equipped: {} };
}

function append(ledger: LedgerEntry[], e: LedgerEntry): LedgerEntry[] {
  const next = [...ledger, e];
  return next.length > LEDGER_LIMIT ? next.slice(-LEDGER_LIMIT) : next;
}

export function credit(w: Wallet, lines: RewardLine[], at: number): Wallet {
  let out = w;
  for (const l of lines) {
    if (l.coins <= 0) continue;
    out = {
      ...out,
      balance: out.balance + l.coins,
      lifetimeEarned: out.lifetimeEarned + l.coins,
      ledger: append(out.ledger, { at, amount: l.coins, reason: l.reason, ...(l.ref ? { ref: l.ref } : {}) })
    };
  }
  return out;
}

export type PurchaseError = 'unknown_item' | 'insufficient_coins' | 'already_owned' | 'level_too_low' | 'stack_full';
export type PurchaseResult = { ok: true; wallet: Wallet; item: ShopItem } | { ok: false; error: PurchaseError };

export function purchase(w: Wallet, itemId: string, level: number, at: number, catalog: readonly ShopItem[] = SHOP_ITEMS): PurchaseResult {
  const item = catalog.find((i) => i.id === itemId);
  if (!item) return { ok: false, error: 'unknown_item' };
  const owned = w.inventory[item.id] ?? 0;
  if (item.kind === 'permanent' && owned > 0) return { ok: false, error: 'already_owned' };
  if (item.kind === 'consumable' && item.maxStack !== undefined && owned >= item.maxStack) return { ok: false, error: 'stack_full' };
  if (level < (item.minLevel ?? 1)) return { ok: false, error: 'level_too_low' };
  if (w.balance < item.price) return { ok: false, error: 'insufficient_coins' };
  return {
    ok: true,
    item,
    wallet: {
      ...w,
      balance: w.balance - item.price,
      ledger: append(w.ledger, { at, amount: -item.price, reason: 'purchase', ref: item.id }),
      inventory: { ...w.inventory, [item.id]: owned + 1 }
    }
  };
}

/** Verbraucht einen Joker, ein Extra-Leben o. Ä. Gibt null zurück, wenn keiner vorhanden ist. */
export function consume(w: Wallet, itemId: string): Wallet | null {
  const n = w.inventory[itemId] ?? 0;
  if (n <= 0) return null;
  return { ...w, inventory: { ...w.inventory, [itemId]: n - 1 } };
}

export function equip(w: Wallet, itemId: string, catalog: readonly ShopItem[] = SHOP_ITEMS): Wallet | null {
  const item = catalog.find((i) => i.id === itemId);
  if (!item || !item.slot || !(w.inventory[itemId] ?? 0)) return null;
  return { ...w, equipped: { ...w.equipped, [item.slot]: item.id } };
}

export const owns = (w: Wallet, itemId: string) => (w.inventory[itemId] ?? 0) > 0;
