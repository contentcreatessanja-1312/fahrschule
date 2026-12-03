import { AD_REWARD, adRewardStatus } from '@fahrschule/core';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { ads } from '@/ads/ads';
import { useAds } from '@/ads/useAds';
import { useStore } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Coin, T } from '@/ui/components';
import { radius, space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

const clock = (t: number) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

/**
 * Freiwilliges Rewarded-Video: „Video schauen und 100 Coins verdienen“.
 *
 * - Unsichtbar, wo es keine Werbung gibt (Web, Expo Go) oder ohne Einwilligung/SDK.
 * - Am Limit (8 in 24 Stunden) deaktiviert mit Hinweis und Uhrzeit des nächsten Videos.
 * - Ohne geladenes Video (offline, keine Anzeige) deaktiviert – die App läuft normal weiter.
 * - Coins gibt es nur, wenn AdMob „Belohnung verdient“ meldet (Video vollständig angesehen).
 */
export function RewardedAdButton({ compact }: { compact?: boolean }) {
  const ad = useAds();
  const { state, rewardAdView } = useStore();
  const { c } = useTheme();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now);
  const status = adRewardStatus(state.adViews, now);
  const visible = ad.supported && ad.canRequestAds;

  // Uhr weiterlaufen lassen, damit der Button nach Ablauf des Fensters von selbst wieder frei wird.
  useEffect(() => {
    if (!visible) return;
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, [visible]);

  // Sichtbar, aber nichts geladen (z. B. nach Offline-Phase): einen neuen Versuch anstoßen.
  useEffect(() => {
    if (visible && !ad.ready && !ad.loading && status.remaining > 0) ads.load();
  }, [visible, ad.ready, ad.loading, status.remaining]);

  if (!visible) return null;

  const limit = status.remaining <= 0;
  const disabled = busy || limit || !ad.ready;
  const title = limit
    ? `Heute schon ${AD_REWARD.maxPerWindow} Videos geschaut`
    : `Video schauen und ${AD_REWARD.coins} Coins verdienen`;
  const sub = limit
    ? status.nextAt ? `Nächstes Video ab ${clock(status.nextAt)} Uhr` : ''
    : !ad.ready
      ? ad.loading ? 'Video wird geladen …' : 'Gerade kein Video verfügbar'
      : `Noch ${status.remaining} von ${AD_REWARD.maxPerWindow} · freiwillig`;

  const watch = async () => {
    if (disabled) return;
    setBusy(true);
    setNote(null);
    let rewarded = false;
    const result = await ads.showRewarded(() => { rewarded = rewardAdView() !== null; });
    setBusy(false);
    setNow(Date.now());
    if (result === 'dismissed') setNote('Video vorzeitig beendet – keine Coins.');
    else if (result === 'unavailable' && !rewarded) setNote('Gerade kein Video verfügbar. Versuch es später noch mal.');
  };

  return (
    <View style={{ gap: 6 }}>
      <Pressable
        onPress={watch}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled, busy }}
        accessibilityLabel={`${title}. ${sub}`}
        style={({ pressed }) => ({
          flexDirection: 'row', alignItems: 'center', gap: space.md,
          padding: compact ? space.md : space.lg, borderRadius: radius.lg,
          backgroundColor: limit ? c.card : c.coinSoft, borderWidth: 1, borderColor: limit ? c.cardBorder : c.coin,
          opacity: disabled && !limit ? 0.6 : pressed ? 0.85 : 1
        })}
      >
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: limit ? c.cardBorder : c.coin, alignItems: 'center', justifyContent: 'center' }}>
          {busy ? <ActivityIndicator color={c.onPrimary} /> : <Icon name={limit ? 'check' : 'play'} size={22} color={limit ? c.textMuted : '#1b1300'} />}
        </View>
        <View style={{ flex: 1 }}>
          <T v="h3" color={limit ? c.textMuted : c.text}>{title}</T>
          {!!sub && <T v="small" color={c.textMuted}>{sub}</T>}
        </View>
        {!limit && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Coin size={18} />
            <T v="h3" color={c.coin}>+{AD_REWARD.coins}</T>
          </View>
        )}
      </Pressable>
      {note && <T v="small" color={c.textMuted} style={{ textAlign: 'center' }}>{note}</T>}
    </View>
  );
}
