import type { RewardLine, RewardReason } from './rewards';
import type { DayNumber } from '../time';
import { monthOf, priceOf, SHOP_ITEMS, type ShopItem, type CosmeticSlot } from './shop';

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

export type PurchaseError = 'unknown_item' | 'insufficient_coins' | 'already_owned' | 'level_too_low' | 'stack_full' | 'not_available' | 'coming_soon' | 'not_ready';
export type PurchaseResult = { ok: true; wallet: Wallet; item: ShopItem; price: number } | { ok: false; error: PurchaseError };

/** Umstände eines Kaufs: Tag (Wochenangebot, Saison) und Bereitschaft (Spezial-Artikel). */
export interface PurchaseContext {
  level: number;
  day: DayNumber | null;
  ready?: boolean;
}

/** Prüft, ob ein Artikel gekauft werden kann, ohne zu kaufen. */
export function purchaseBlocker(w: Wallet, item: ShopItem, ctx: PurchaseContext, catalog: readonly ShopItem[] = SHOP_ITEMS): PurchaseError | null {
  const owned = w.inventory[item.id] ?? 0;
  if (item.comingSoon) return 'coming_soon';
  if (item.kind === 'permanent' && owned > 0) return 'already_owned';
  if (item.kind === 'consumable' && item.maxStack !== undefined && owned >= item.maxStack) return 'stack_full';
  if (item.months && ctx.day !== null && !item.months.includes(monthOf(ctx.day))) return 'not_available';
  if (item.requiresReady && !ctx.ready) return 'not_ready';
  if (ctx.level < (item.minLevel ?? 1)) return 'level_too_low';
  if (w.balance < priceOf(item, ctx.day, catalog)) return 'insufficient_coins';
  return null;
}

/**
 * Kauft einen Artikel. Zeitlich wirkende Artikel (kind „timed“) landen nicht im Vorrat;
 * ihre Wirkung setzt engine.buy.
 */
export function purchase(w: Wallet, itemId: string, ctx: PurchaseContext | number, at: number, catalog: readonly ShopItem[] = SHOP_ITEMS): PurchaseResult {
  const c: PurchaseContext = typeof ctx === 'number' ? { level: ctx, day: null } : ctx;
  const item = catalog.find((i) => i.id === itemId);
  if (!item) return { ok: false, error: 'unknown_item' };
  const blocker = purchaseBlocker(w, item, c, catalog);
  if (blocker) return { ok: false, error: blocker };
  const price = priceOf(item, c.day, catalog);
  const owned = w.inventory[item.id] ?? 0;
  return {
    ok: true,
    item,
    price,
    wallet: {
      ...w,
      balance: w.balance - price,
      ledger: append(w.ledger, { at, amount: -price, reason: 'purchase', ref: item.id }),
      inventory: item.kind === 'timed' ? w.inventory : { ...w.inventory, [item.id]: owned + 1 }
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
