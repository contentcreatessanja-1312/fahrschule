import { DEFAULT_PROFILE, ONBOARDING, type Profile } from '@fahrschule/core';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { EXAM_DATE_CHOICES, isoInDays } from '@/features/profileOptions';
import { useStore } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Button, ProgressBar, Screen, T } from '@/ui/components';
import { radius, space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

/**
 * Onboarding: Name (optional), Prüfungstermin, Lernstil-Fragen. Dauert unter einer Minute,
 * jede Frage ist überspringbar über sinnvolle Standardwerte.
 */
export default function Onboarding() {
  const router = useRouter();
  const store = useStore();
  const { c } = useTheme();
  const [profile, setProfile] = useState<Profile>({ ...DEFAULT_PROFILE, ...store.state.profile });
  const [step, setStep] = useState(0);
  const steps = 2 + ONBOARDING.length; // Willkommen + Termin + Fragen
  const finish = () => { store.onboard(profile); router.replace('/'); };
  const nextStep = () => (step + 1 >= steps ? finish() : setStep(step + 1));

  const Choice = ({ label, hint, selected, onPress }: { label: string; hint?: string; selected: boolean; onPress: () => void }) => (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected }}
      style={({ pressed }) => ({ padding: space.lg, borderRadius: radius.md, borderWidth: 2, borderColor: selected ? c.primary : c.cardBorder, backgroundColor: selected ? c.primarySoft : c.card, opacity: pressed ? 0.85 : 1, flexDirection: 'row', alignItems: 'center', gap: space.md })}>
      <View style={{ flex: 1 }}>
        <T v="h3">{label}</T>
        {hint && <T v="small" color={c.textMuted}>{hint}</T>}
      </View>
      {selected && <Icon name="check" color={c.primary} />}
    </Pressable>
  );

  let body: React.ReactNode;
  if (step === 0) {
    body = (
      <>
        <T style={{ fontSize: 56 }}>🚗</T>
        <T v="h1">Willkommen!</T>
        <T color={c.textMuted} style={{ lineHeight: 22 }}>
          Diese App bereitet dich auf die Theorieprüfung Klasse B vor. Sie merkt sich, was dir schwerfällt, wiederholt genau das und sagt dir ehrlich, wann du bereit bist. Für jede Lernrunde gibt es Coins, Level und Abzeichen.
        </T>
        <T v="h3" style={{ marginTop: space.md }}>Wie dürfen wir dich nennen?</T>
        <TextInput value={profile.name} onChangeText={(name) => setProfile({ ...profile, name: name.slice(0, 24) })} placeholder="Vorname (optional)" placeholderTextColor={c.textFaint}
          accessibilityLabel="Vorname, optional" style={{ borderWidth: 2, borderColor: c.cardBorder, borderRadius: radius.md, padding: space.lg, color: c.text, fontSize: 17, backgroundColor: c.card }} />
        <T v="tiny" color={c.textFaint}>Bleibt nur auf deinem Gerät.</T>
      </>
    );
  } else if (step === 1) {
    const current = profile.examDate;
    body = (
      <>
        <T v="h1">Wann ist deine Prüfung?</T>
        <T color={c.textMuted}>Dann planen wir dein Tagespensum passend.</T>
        {EXAM_DATE_CHOICES.map((ch) => {
          const iso = ch.days === null ? null : isoInDays(ch.days);
          return <Choice key={ch.label} label={ch.label} selected={ch.days === null ? current === null : current === iso} onPress={() => setProfile({ ...profile, examDate: iso })} />;
        })}
      </>
    );
  } else {
    const q = ONBOARDING[step - 2]!;
    body = (
      <>
        <T v="h1">{q.question}</T>
        {q.options.map((o) => (
          <Choice key={String(o.value)} label={o.label} hint={o.hint} selected={profile[q.key] === o.value} onPress={() => setProfile({ ...profile, [q.key]: o.value })} />
        ))}
      </>
    );
  }

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <View style={{ flex: 1 }}><ProgressBar value={(step + 1) / steps} /></View>
        {step > 0 && <T v="small" color={c.textMuted} onPress={() => setStep(step - 1)} accessibilityRole="button">Zurück</T>}
      </View>
      <View style={{ gap: space.md, marginTop: space.lg }}>{body}</View>
      <Button label={step + 1 >= steps ? 'Los geht’s' : 'Weiter'} icon="arrow" onPress={nextStep} style={{ marginTop: space.lg }} />
    </Screen>
  );
}
