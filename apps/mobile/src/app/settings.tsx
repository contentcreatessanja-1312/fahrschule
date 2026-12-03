import { exportPersonalData, ONBOARDING, type Profile } from '@fahrschule/core';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, Share, Switch, TextInput, View } from 'react-native';
import { ads } from '@/ads/ads';
import { useAds } from '@/ads/useAds';
import { Header } from '@/features/Header';
import { useGoBack } from '@/features/nav';
import { EXAM_DATE_CHOICES, isoInDays } from '@/features/profileOptions';
import { useStore } from '@/state/store';
import { Button, Card, Screen, T } from '@/ui/components';
import { radius, space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

/** Profil, Lernziele und Datenschutz (Export, Löschen, Einwilligung Bestenliste). */
export default function Settings() {
  const router = useRouter();
  const goBack = useGoBack();
  const store = useStore();
  const { c } = useTheme();
  const p = store.state.profile;
  const [confirmReset, setConfirmReset] = useState(false);
  const ad = useAds();
  const set = (patch: Partial<Profile>) => store.updateProfile(patch);

  const exportData = async () => {
    const json = exportPersonalData(store.state);
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      a.download = 'fahrschule-meine-daten.json';
      a.click();
    } else {
      await Share.share({ message: json, title: 'Meine Lerndaten' });
    }
  };

  const Chip = ({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) => (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected }}
      style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: selected ? c.primary : c.cardBorder, backgroundColor: selected ? c.primarySoft : c.card }}>
      <T v="small" color={selected ? c.text : c.textMuted}>{label}</T>
    </Pressable>
  );

  return (
    <Screen>
      <Header title="Profil und Einstellungen" onClose={goBack} icon="back" />

      <Card style={{ gap: space.md }}>
        <T v="h3">Name</T>
        <TextInput value={p.name} onChangeText={(name) => set({ name: name.slice(0, 24) })} placeholder="Vorname (optional)" placeholderTextColor={c.textFaint}
          style={{ borderWidth: 1, borderColor: c.cardBorder, borderRadius: radius.sm, padding: space.md, color: c.text, fontSize: 16 }} accessibilityLabel="Vorname" />
        <T v="h3">Prüfungstermin</T>
        <T v="small" color={c.textMuted}>{p.examDate ? `Aktuell: ${new Date(p.examDate).toLocaleDateString('de-DE')}` : 'Noch kein Termin'}</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {EXAM_DATE_CHOICES.map((ch) => <Chip key={ch.label} label={ch.label} selected={false} onPress={() => set({ examDate: ch.days === null ? null : isoInDays(ch.days) })} />)}
        </View>
        {ONBOARDING.filter((q) => q.key !== 'experience').map((q) => (
          <View key={q.key} style={{ gap: space.sm }}>
            <T v="h3">{q.question}</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {q.options.map((o) => <Chip key={String(o.value)} label={o.label} selected={p[q.key] === o.value} onPress={() => set({ [q.key]: o.value })} />)}
            </View>
          </View>
        ))}
      </Card>

      <Card style={{ gap: space.md }}>
        <T v="h3">Datenschutz</T>
        <T v="small" color={c.textMuted}>Alle Lerndaten werden nur auf diesem Gerät gespeichert. Es gibt kein Konto und keine Weitergabe deiner Lerndaten.</T>
        {ad.supported && (
          <T v="small" color={c.textMuted}>Werbung: Freiwillige Videos für Coins kommen von Google AdMob. Google verarbeitet dabei Geräte- und Nutzungsdaten nur so, wie du es beim Start erlaubt hast. Deine Lerndaten bekommt Google nicht.</T>
        )}
        {ad.supported && ad.privacyOptionsRequired && (
          <Button label="Datenschutz-Einstellungen für Werbung" kind="outline" onPress={() => { void ads.showPrivacyOptions(); }} />
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ flex: 1 }}>
            <T>An Bestenlisten teilnehmen</T>
            <T v="small" color={c.textMuted}>Nur mit Pseudonym. Bestenlisten folgen in einem späteren Update; ohne deine Zustimmung wird nie etwas übertragen.</T>
          </View>
          <Switch value={p.leaderboardOptIn} onValueChange={(v) => set({ leaderboardOptIn: v })} accessibilityLabel="Einwilligung Bestenliste" />
        </View>
        <Button label="Meine Daten exportieren" kind="outline" onPress={exportData} />
        {!confirmReset ? (
          <Button label="Alle Daten löschen" kind="ghost" onPress={() => setConfirmReset(true)} />
        ) : (
          <View style={{ gap: space.sm }}>
            <T color={c.danger}>Wirklich alles löschen? Fortschritt, Coins und Käufe gehen verloren.</T>
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              <Button style={{ flex: 1 }} kind="outline" label="Abbrechen" onPress={() => setConfirmReset(false)} />
              <Button style={{ flex: 1 }} label="Löschen" onPress={() => { store.reset(); router.replace('/onboarding'); }} />
            </View>
          </View>
        )}
      </Card>

      <T v="tiny" color={c.textFaint} style={{ textAlign: 'center' }}>
        Eigene Übungsfragen nach StVO, StVG, FeV und StVZO, Rechtsstand Dezember 2026. Kein amtlicher Fragenkatalog. Bewertung nach dem Fehlerpunkte-System der Theorieprüfung Klasse B.
      </T>
    </Screen>
  );
}
