import {
  levelInfo, priceOf, purchaseBlocker, SHOP_ITEMS, weeklyOffer, WEEKLY_DISCOUNT,
  type CosmeticSlot, type PurchaseError, type ShopCategory, type ShopItem
} from '@fahrschule/core';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useGoBack } from '@/features/nav';
import { RewardedAdButton } from '@/features/RewardedAdButton';
import { lookOf, remaining } from '@/features/shopMeta';
import { today, useStore } from '@/state/store';
import { Icon, type IconName } from '@/ui/Icon';
import { Button, Coin, ProgressBar, Screen, T } from '@/ui/components';
import { AVATARS, BACKGROUND_GLOW, FRAMES, PALETTES, radius, space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

const TABS: { id: ShopCategory; label: string; icon: IconName; title: string; sub: string }[] = [
  { id: 'powerup', label: 'Power-Ups', icon: 'bolt', title: 'Power-Ups', sub: 'Für besseres Lernen und mehr Erfolg' },
  { id: 'booster', label: 'Booster', icon: 'sparkle', title: 'Fortschritts-Booster', sub: 'Schneller zu Coins und Level' },
  { id: 'cosmetic', label: 'Themes', icon: 'palette', title: 'Themes und Stil', sub: 'Mach die App zu deiner' },
  { id: 'minigame', label: 'Mini-Games', icon: 'game', title: 'Mini-Spiele und Modi', sub: 'Lernen, das sich wie Spielen anfühlt' },
  { id: 'special', label: 'Spezial', icon: 'gift', title: 'Spezial und Limited', sub: 'Nur für kurze Zeit oder für die Besten' }
];

const INFO: Record<ShopCategory, string> = {
  powerup: 'Power-Ups setzt du direkt im Quiz oder vor einer Simulation ein. Eine Simulation mit Zeitbonus oder Erklärungen gilt als Übungssimulation und zählt nicht für den Bereitschafts-Check: Der soll ehrlich bleiben.',
  booster: 'Booster wirken sofort nach dem Kauf. Ein erneuter Kauf verlängert die Laufzeit.',
  cosmetic: 'Rein optisch, ohne Einfluss aufs Lernen. Gekaufte Artikel kannst du jederzeit wechseln.',
  minigame: 'Jedes Mini-Spiel bringt einmal am Tag Bonus-Coins. Die Tagesbox öffnest du kostenlos, sobald dein Tagesziel erreicht ist.',
  special: 'Das Angebot der Woche wechselt jeden Montag. Saisonale Artikel gibt es nur in bestimmten Monaten.'
};

const SLOT_LABEL: Record<CosmeticSlot, string> = { theme: 'Themes', avatar: 'Avatare', frame: 'Avatar-Rahmen', background: 'Hintergründe', coinfx: 'Coin-Effekte' };

const ERRORS: Record<PurchaseError, string> = {
  unknown_item: 'Diesen Artikel gibt es nicht.',
  insufficient_coins: 'Dafür reichen deine Coins noch nicht. Ein paar Runden, dann klappt’s!',
  already_owned: 'Den hast du schon.',
  level_too_low: 'Dafür brauchst du ein höheres Level.',
  stack_full: 'Davon hast du schon die Höchstzahl.',
  not_available: 'Gerade nicht erhältlich.',
  coming_soon: 'Kommt bald.',
  not_ready: 'Erst, wenn der Bereitschafts-Check dir grünes Licht gibt.'
};

export default function Shop() {
  const router = useRouter();
  const goBack = useGoBack();
  const store = useStore();
  const { c } = useTheme();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<ShopCategory>(TABS.some((t) => t.id === params.tab) ? (params.tab as ShopCategory) : 'powerup');
  const [selected, setSelected] = useState<ShopItem | null>(null);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [info, setInfo] = useState(false);
  const day = today();
  const now = Date.now();
  const s = store.state;
  const w = s.wallet;
  const lvl = levelInfo(s.xp);
  const bc = store.buyContext();
  const ctx = { level: lvl.level, day: bc.day ?? null, ready: bc.ready };
  const offer = weeklyOffer(day);
  const meta = TABS.find((t) => t.id === tab)!;

  const confirmBuy = (item: ShopItem) => {
    const err = store.purchase(item.id);
    setSelected(null);
    if (err) { setMsg({ text: ERRORS[err], ok: false }); return; }
    if (item.slot) store.equip(item.id);
    const how = item.kind === 'timed' ? 'Läuft ab sofort.' : item.category === 'powerup' ? 'Du findest es im Quiz unter „Power-Ups“.' : item.slot ? 'Ist schon ausgerüstet.' : '';
    setMsg({ text: `${item.name} gehört dir! ${how}`, ok: true });
  };

  const items = SHOP_ITEMS.filter((i) => i.category === tab);
  const showOffer = offer && (tab === 'special' || offer.category === tab);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Screen>
        {/* Kopf: Zurück und Kontostand */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel="Zurück" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" color={c.text} />
          </Pressable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder, borderRadius: radius.lg, paddingVertical: 8, paddingLeft: 12, paddingRight: 8 }}>
            <Coin size={34} />
            <View>
              <T v="h2">{w.balance.toLocaleString('de-DE')}</T>
              <T v="tiny" color={c.coin}>Coins</T>
            </View>
            <Pressable onPress={() => router.push('/coins')} accessibilityRole="button" accessibilityLabel="Coins verdienen"
              style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', marginLeft: 4 }}>
              <Icon name="plus" color={c.onPrimary} />
            </Pressable>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Coin size={64} />
          <View style={{ flex: 1 }}>
            <T style={{ fontSize: 32, fontWeight: '800', letterSpacing: -0.5 }}>Dein Shop</T>
            <T color={c.textMuted}>Werde zum Theorie-Profi. Fahr sicher. Gewinne.</T>
          </View>
        </View>

        <RewardedAdButton compact />

        {/* Kategorien */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, paddingVertical: 4 }}>
          {TABS.map((t) => {
            const on = tab === t.id;
            return (
              <Pressable key={t.id} onPress={() => { setTab(t.id); setMsg(null); setSelected(null); setInfo(false); }} accessibilityRole="tab" accessibilityState={{ selected: on }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, height: 52, borderRadius: radius.md, borderWidth: 1.5,
                  backgroundColor: on ? c.primarySoft : c.card, borderColor: on ? c.primary : c.cardBorder,
                  ...(on ? { shadowColor: c.primary, shadowOpacity: 0.6, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } } : {}) }}>
                <Icon name={t.icon} size={22} color={on ? c.text : c.textMuted} />
                <T v="h3" color={on ? c.text : c.textMuted}>{t.label}</T>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.xs }}>
          <Icon name={meta.icon} size={26} color={c.coin} />
          <T v="h2" style={{ flex: 1 }}>{meta.title}</T>
          <Pressable onPress={() => setInfo(!info)} accessibilityRole="button" accessibilityLabel="Erklärung" hitSlop={10}>
            <Icon name="info" size={22} color={c.textMuted} />
          </Pressable>
        </View>
        <T v="small" color={c.textMuted} style={{ marginTop: -6 }}>{meta.sub}</T>
        {info && <View style={{ backgroundColor: c.card, borderRadius: radius.md, padding: space.md, borderWidth: 1, borderColor: c.cardBorder }}><T v="small" color={c.textMuted}>{INFO[tab]}</T></View>}

        {msg && (
          <View style={{ borderRadius: radius.md, padding: space.md, borderWidth: 1, borderColor: msg.ok ? c.success : c.warn, backgroundColor: msg.ok ? c.successSoft : c.coinSoft }}>
            <T color={msg.ok ? '#c7f5d4' : c.warn}>{msg.text}</T>
          </View>
        )}

        {showOffer && offer && (
          <Pressable onPress={() => setSelected(offer)} accessibilityRole="button" accessibilityLabel={`Angebot der Woche: ${offer.name}`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg, borderWidth: 1.5, borderColor: c.coin, backgroundColor: c.coinSoft }}>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.coin, alignItems: 'center', justifyContent: 'center' }}>
              <T v="h3" color="#2a1d00">−{Math.round(WEEKLY_DISCOUNT * 100)}%</T>
            </View>
            <View style={{ flex: 1 }}>
              <T v="tiny" color={c.coin}>ANGEBOT DER WOCHE</T>
              <T v="h3">{offer.name}</T>
              <T v="small" color={c.textMuted}>statt {offer.price} nur {priceOf(offer, day)} Coins · bis Sonntag</T>
            </View>
            <Icon name="arrow" color={c.coin} />
          </Pressable>
        )}

        {tab === 'minigame' && (
          <Pressable onPress={() => router.push('/minigames')} accessibilityRole="button"
            style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: c.primary, backgroundColor: c.primarySoft }}>
            <Icon name="gift" size={30} color={c.coin} />
            <View style={{ flex: 1 }}>
              <T v="h3">Tagesbox und deine Spiele</T>
              <T v="small" color={c.textMuted}>Gekaufte Mini-Spiele spielen, Tagesbox öffnen</T>
            </View>
            <Icon name="arrow" color={c.text} />
          </Pressable>
        )}

        {tab === 'cosmetic'
          ? (Object.keys(SLOT_LABEL) as CosmeticSlot[]).map((slot) => (
            <View key={slot} style={{ gap: space.sm }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.sm }}>
                <T v="h3">{SLOT_LABEL[slot]}</T>
                {w.equipped[slot] ? <T v="small" color={c.primary} onPress={() => store.unequip(slot)}>Standard verwenden</T> : <T v="small" color={c.textFaint}>Standard aktiv</T>}
              </View>
              <Grid items={items.filter((i) => i.slot === slot)} onPick={setSelected} />
            </View>
          )).concat(<View key="rest" style={{ gap: space.sm }}><T v="h3" style={{ marginTop: space.sm }}>Sounds</T><Grid items={items.filter((i) => !i.slot)} onPick={setSelected} /></View>)
          : <Grid items={items} onPick={setSelected} />}
        <View style={{ height: 70 }} />
      </Screen>

      {/* Fußleiste: Level, XP, Serie – oder Kaufbestätigung */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg, paddingBottom: space.lg, alignItems: 'center' }} pointerEvents="box-none">
        <View style={{ width: '100%', maxWidth: 560, borderRadius: radius.lg, borderWidth: 1, borderColor: selected ? c.coin : c.cardBorder, backgroundColor: c.cardRaised, padding: space.md }}>
          {selected ? (
            <Confirm item={selected} onCancel={() => setSelected(null)} onBuy={() => confirmBuy(selected)} onEquip={() => { store.equip(selected.id); setSelected(null); }} ctx={ctx} day={day} now={now} />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <Icon name="shield" size={30} color={c.coin} />
              <View>
                <T v="h3" color={c.coin}>Level {lvl.level}</T>
                <T v="tiny" color={c.coin}>{lvl.title}</T>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <ProgressBar value={lvl.progress} height={8} />
                <T v="tiny" color={c.textMuted} style={{ textAlign: 'center' }}>{lvl.xpIntoLevel} / {lvl.xpForNext} XP</T>
              </View>
              <Icon name="flame" size={26} color={c.warn} />
              <View>
                <T v="tiny" color={c.warn}>Serie</T>
                <T v="h3" color={c.warn}>{s.streak.current} T.</T>
              </View>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  function Grid({ items: list, onPick }: { items: ShopItem[]; onPick: (i: ShopItem) => void }) {
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        {list.map((item) => <ItemCard key={item.id} item={item} onPress={() => onPick(item)} />)}
      </View>
    );
  }

  function ItemCard({ item, onPress }: { item: ShopItem; onPress: () => void }) {
    const look = lookOf(item.id, item.category);
    const count = w.inventory[item.id] ?? 0;
    const owned = item.kind === 'permanent' && count > 0;
    const equipped = !!item.slot && w.equipped[item.slot] === item.id;
    const blocker = purchaseBlocker(w, item, ctx);
    const price = priceOf(item, day);
    const active = item.effect ? remaining(s.effects[`${item.effect.key}Until`], now) : null;
    const dim = blocker === 'coming_soon' || blocker === 'not_available' || blocker === 'level_too_low' || blocker === 'not_ready';
    const tint = `${look.accent}22`;
    return (
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${item.name}, ${owned ? 'gekauft' : `${price} Coins`}`}
        style={({ pressed }) => ({ flexGrow: 1, flexBasis: 150, maxWidth: '100%', minHeight: 230, borderRadius: radius.lg, borderWidth: 1.5, borderColor: `${look.accent}88`, backgroundColor: c.card, padding: space.md, gap: 6, opacity: pressed ? 0.85 : 1, overflow: 'hidden' })}>
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 90, backgroundColor: tint }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Preview item={item} accent={look.accent} icon={look.icon} />
          {item.kind === 'consumable' && count > 0 && <Badge text={`×${count}`} color={c.text} bg={c.primary} />}
          {owned && <Badge text={equipped ? 'Aktiv' : 'Deins'} color="#fff" bg={c.success} />}
        </View>
        <T v="h3" numberOfLines={2}>{item.name}</T>
        <T v="small" color={c.textMuted} numberOfLines={4} style={{ flex: 1 }}>{item.description}</T>
        {active && <T v="tiny" color={c.success}>Aktiv · {active}</T>}
        {blocker === 'level_too_low' && <T v="tiny" color={c.warn}>ab Level {item.minLevel}</T>}
        {blocker === 'not_available' && <T v="tiny" color={c.warn}>{item.months ? 'Saisonal, gerade nicht erhältlich' : 'Nicht erhältlich'}</T>}
        {blocker === 'not_ready' && <T v="tiny" color={c.warn}>Erst bei grünem Licht</T>}
        {owned ? (
          <View style={{ height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: c.cardRaised }}>
            <T v="small" color={equipped ? c.success : c.text}>{item.slot ? (equipped ? 'Ausgerüstet' : 'Ausrüsten') : 'Freigeschaltet'}</T>
          </View>
        ) : blocker === 'coming_soon' ? (
          <View style={{ height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: c.primarySoft }}><T v="small" color={c.primary}>Bald verfügbar</T></View>
        ) : (
          <View style={{ height: 40, borderRadius: radius.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: dim ? c.cardRaised : c.coin, borderWidth: 1, borderColor: dim ? c.cardBorder : '#c98a0c', opacity: dim ? 0.6 : blocker === 'insufficient_coins' ? 0.75 : 1 }}>
            <Coin size={22} />
            <T v="h3" color={dim ? c.textMuted : '#2a1d00'}>{price}</T>
            {price < item.price && <Text style={{ color: dim ? c.textMuted : '#5a4310', textDecorationLine: 'line-through', fontSize: 12 }}>{item.price}</Text>}
          </View>
        )}
      </Pressable>
    );
  }

  function Preview({ item, accent, icon }: { item: ShopItem; accent: string; icon: IconName }) {
    const box = { width: 56, height: 56, borderRadius: 28, alignItems: 'center' as const, justifyContent: 'center' as const, backgroundColor: `${accent}33`, borderWidth: 1, borderColor: `${accent}66` };
    if (item.slot === 'avatar') return <View style={box}><Text style={{ fontSize: 30 }}>{AVATARS[item.id]}</Text></View>;
    if (item.slot === 'theme') { const p = PALETTES[item.id]; return <View style={{ ...box, backgroundColor: p?.bg, borderColor: p?.primary, borderWidth: 3 }}><View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: p?.primary }} /></View>; }
    if (item.slot === 'frame') return <View style={{ ...box, borderWidth: 4, borderColor: FRAMES[item.id], backgroundColor: c.cardRaised }}><Text style={{ fontSize: 26 }}>🚗</Text></View>;
    if (item.slot === 'background') return <View style={{ ...box, backgroundColor: BACKGROUND_GLOW[item.id] }} />;
    if (item.slot === 'coinfx') return <View style={box}><Icon name="sparkle" size={30} color={c.coin} /></View>;
    if (item.id === 'booster_coins_2x') return <View style={box}><Coin size={32} /></View>;
    return <View style={box}><Icon name={icon} size={30} color={accent} /></View>;
  }
}

function Badge({ text, color, bg }: { text: string; color: string; bg: string }) {
  return <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}><Text style={{ color, fontSize: 12, fontWeight: '700' }}>{text}</Text></View>;
}

function Confirm({ item, onCancel, onBuy, onEquip, ctx, day, now }: {
  item: ShopItem; onCancel: () => void; onBuy: () => void; onEquip: () => void;
  ctx: { level: number; day: number | null; ready?: boolean }; day: number; now: number;
}) {
  const store = useStore();
  const { c } = useTheme();
  const w = store.state.wallet;
  const owned = item.kind === 'permanent' && (w.inventory[item.id] ?? 0) > 0;
  const blocker = purchaseBlocker(w, item, ctx);
  const price = priceOf(item, day);
  const active = item.effect ? remaining(store.state.effects[`${item.effect.key}Until`], now) : null;
  return (
    <View style={{ gap: space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        <T v="h3" style={{ flex: 1 }}>{item.name}</T>
        <Pressable onPress={onCancel} accessibilityRole="button" accessibilityLabel="Schließen" hitSlop={10}><Icon name="close" size={20} color={c.textMuted} /></Pressable>
      </View>
      <T v="small" color={c.textMuted}>{item.description}{active ? ` Aktiv, ${active}. Ein Kauf verlängert die Laufzeit.` : ''}</T>
      {owned ? (
        item.slot ? <Button label={w.equipped[item.slot] === item.id ? 'Ist ausgerüstet' : 'Ausrüsten'} disabled={w.equipped[item.slot] === item.id} onPress={onEquip} /> : <Button label="Schon freigeschaltet" disabled onPress={onCancel} />
      ) : blocker && blocker !== 'insufficient_coins' ? (
        <Button label={ERRORS[blocker]} kind="outline" disabled onPress={onCancel} />
      ) : (
        <Pressable onPress={onBuy} disabled={blocker === 'insufficient_coins'} accessibilityRole="button" accessibilityLabel={`Für ${price} Coins kaufen`}
          style={({ pressed }) => ({ height: 52, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, backgroundColor: c.coin, opacity: blocker ? 0.5 : pressed ? 0.85 : 1 })}>
          <T v="h3" color="#2a1d00">{blocker ? `Noch ${price - w.balance} Coins` : 'Kaufen für'}</T>
          {!blocker && <><Coin size={24} /><T v="h3" color="#2a1d00">{price}</T></>}
        </Pressable>
      )}
    </View>
  );
}
