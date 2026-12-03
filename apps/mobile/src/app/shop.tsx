import { levelInfo, SHOP_ITEMS, type PurchaseError, type ShopCategory, type ShopItem } from '@fahrschule/core';
import { useState } from 'react';
import { ScrollView, Pressable, View } from 'react-native';
import { Header } from '@/features/Header';
import { useGoBack } from '@/features/nav';
import { useStore } from '@/state/store';
import { Icon, type IconName } from '@/ui/Icon';
import { Button, Card, Coin, CoinPill, Pill, Screen, T } from '@/ui/components';
import { AVATARS, BACKGROUND_GLOW, PALETTES, radius, space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

const CATS: { id: ShopCategory; label: string; icon: IconName }[] = [
  { id: 'avatar', label: 'Avatare', icon: 'star' },
  { id: 'theme', label: 'Themes', icon: 'bulb' },
  { id: 'background', label: 'Hintergründe', icon: 'home' },
  { id: 'boost', label: 'Boosts', icon: 'bolt' },
  { id: 'mode', label: 'Modi', icon: 'brain' },
  { id: 'minigame', label: 'Mini-Spiele', icon: 'trophy' }
];

/** Diese Artikel sind noch nicht spielbar und deshalb noch nicht kaufbar. */
const COMING_SOON = new Set(['game_schilder_memory', 'game_bremsweg_schaetzen', 'game_vorfahrt_puzzle', 'mode_zeitrennen']);

const ERRORS: Record<PurchaseError, string> = {
  unknown_item: 'Diesen Artikel gibt es nicht.',
  insufficient_coins: 'Dafür reichen deine Coins noch nicht – ein paar Runden, dann klappt’s!',
  already_owned: 'Den hast du schon.',
  level_too_low: 'Dafür brauchst du ein höheres Level.',
  stack_full: 'Davon hast du schon die Höchstzahl.'
};

export default function Shop() {
  const goBack = useGoBack();
  const store = useStore();
  const { c } = useTheme();
  const [cat, setCat] = useState<ShopCategory>('avatar');
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const level = levelInfo(store.state.xp).level;
  const w = store.state.wallet;

  const buy = (item: ShopItem) => {
    const err = store.purchase(item.id);
    if (err) setMsg({ text: ERRORS[err], ok: false });
    else {
      if (item.slot) store.equip(item.id);
      setMsg({ text: `${item.name} gehört jetzt dir!`, ok: true });
    }
  };

  return (
    <Screen>
      <Header title="Shop" onClose={goBack} icon="back" right={<CoinPill compact coins={w.balance} />} />
      <T color={c.textMuted}>Coins gibt es nur fürs Lernen – sie sind nicht käuflich. Nichts hier verschafft dir einen Vorteil in der Simulation.</T>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        {CATS.map((k) => (
          <Pressable key={k.id} onPress={() => { setCat(k.id); setMsg(null); }} accessibilityRole="tab" accessibilityState={{ selected: cat === k.id }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill, backgroundColor: cat === k.id ? c.primary : c.card, borderWidth: 1, borderColor: cat === k.id ? c.primary : c.cardBorder }}>
            <Icon name={k.icon} size={16} color={cat === k.id ? '#fff' : c.textMuted} />
            <T v="small" color={cat === k.id ? '#fff' : c.textMuted}>{k.label}</T>
          </Pressable>
        ))}
      </ScrollView>

      {msg && <Card style={{ borderColor: msg.ok ? c.success : c.warn }}><T color={msg.ok ? c.success : c.warn}>{msg.text}</T></Card>}

      {(cat === 'avatar' || cat === 'theme' || cat === 'background') && (
        <Card style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
          <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: c.cardRaised, alignItems: 'center', justifyContent: 'center' }}>
            {cat === 'avatar' ? <T style={{ fontSize: 34 }}>{AVATARS.default}</T> : <Swatch color={cat === 'theme' ? PALETTES.default!.primary : PALETTES.default!.bgGlow} />}
          </View>
          <View style={{ flex: 1 }}>
            <T v="h3">Standard</T>
            <T v="small" color={c.textMuted}>Immer verfügbar.</T>
          </View>
          {!w.equipped[cat] ? <Pill label="Aktiv" color="#fff" bg={c.success} /> : <Button label="Wählen" kind="outline" onPress={() => store.unequip(cat)} />}
        </Card>
      )}

      {SHOP_ITEMS.filter((i) => i.category === cat).map((item) => {
        const count = w.inventory[item.id] ?? 0;
        const owned = item.kind === 'permanent' && count > 0;
        const equipped = !!item.slot && w.equipped[item.slot] === item.id;
        const soon = COMING_SOON.has(item.id);
        const lockedByLevel = level < (item.minLevel ?? 1);
        const preview = item.category === 'avatar' ? <T style={{ fontSize: 34 }}>{AVATARS[item.id]}</T>
          : item.category === 'theme' ? <Swatch color={PALETTES[item.id]?.primary ?? c.primary} />
          : item.category === 'background' ? <Swatch color={BACKGROUND_GLOW[item.id] ?? c.bgGlow} />
          : <Icon name={item.category === 'boost' ? 'bolt' : item.category === 'mode' ? 'brain' : 'trophy'} size={30} color={c.coin} />;
        return (
          <Card key={item.id} style={{ gap: space.md }}>
            <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
              <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: c.cardRaised, alignItems: 'center', justifyContent: 'center' }}>{preview}</View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="h3">{item.name}</T>
                <T v="small" color={c.textMuted}>{item.description}</T>
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                  {item.minLevel && <Pill label={`ab Level ${item.minLevel}`} color={lockedByLevel ? c.warn : c.textMuted} bg={c.cardRaised} />}
                  {item.kind === 'consumable' && <Pill label={`Vorrat: ${count}${item.maxStack ? `/${item.maxStack}` : ''}`} color={c.textMuted} bg={c.cardRaised} />}
                  {soon && <Pill label="Bald verfügbar" color={c.primary} bg={c.primarySoft} />}
                </View>
              </View>
            </View>
            {owned ? (
              item.slot ? <Button label={equipped ? 'Ausgerüstet' : 'Ausrüsten'} kind={equipped ? 'ghost' : 'outline'} disabled={equipped} onPress={() => store.equip(item.id)} />
                : <Button label="Freigeschaltet" kind="ghost" disabled onPress={() => {}} />
            ) : (
              <Pressable onPress={() => buy(item)} disabled={soon || lockedByLevel} accessibilityRole="button" accessibilityLabel={`${item.name} für ${item.price} Coins kaufen`}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, minHeight: 48, borderRadius: radius.md, backgroundColor: w.balance >= item.price && !soon && !lockedByLevel ? c.coin : c.cardRaised, opacity: soon || lockedByLevel ? 0.5 : pressed ? 0.85 : 1 })}>
                <Coin size={22} />
                <T v="h3" color={w.balance >= item.price && !soon && !lockedByLevel ? '#2a1d00' : c.textMuted}>{item.price}</T>
              </Pressable>
            )}
          </Card>
        );
      })}
    </Screen>
  );
}

function Swatch({ color }: { color: string }) {
  return <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: color, borderWidth: 2, borderColor: '#ffffff33' }} />;
}
