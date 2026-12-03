import type { Answer, Question, SourceRef } from '@fahrschule/core';
import { Pressable, TextInput, View } from 'react-native';
import { Icon } from '@/ui/Icon';
import { Pill, SceneBox, SignImage, T } from '@/ui/components';
import { radius, space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

export const formatSource = (s: SourceRef) => (s.law === 'Fachwissen' ? s.ref : s.ref.startsWith('Zeichen') ? `${s.ref} StVO` : `${s.ref} ${s.law}`);

interface Props {
  question: Question;
  optionOrder: string[];
  hidden?: string[];
  answer: Answer | null;
  onChange: (a: Answer) => void;
  /** Nach dem Prüfen: Lösung und Erklärung zeigen */
  reveal: boolean;
  correct?: boolean | null;
}

/**
 * Frage mit Medien, Antworten (mehrere können richtig sein) bzw. Zahleneingabe.
 * Nach dem Prüfen werden richtige Antworten grün, falsch gewählte rot markiert und die Erklärung mit Quellen gezeigt.
 */
export function QuestionView({ question: q, optionOrder, hidden = [], answer, onChange, reveal, correct }: Props) {
  const { c } = useTheme();
  const selected = answer?.kind === 'choice' ? answer.selected : [];
  const toggle = (id: string) => {
    if (reveal) return;
    onChange({ kind: 'choice', selected: selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id] });
  };

  return (
    <View style={{ gap: space.md }}>
      <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
        <Pill label={`${q.points} Punkte`} color={q.points === 5 ? '#fff' : c.textMuted} bg={q.points === 5 ? c.danger : c.cardRaised} />
        {q.media?.kind === 'scene' && <Pill label="Situationsfrage" color={c.primary} bg={c.primarySoft} />}
        {q.media?.kind === 'sign' && <Pill label="Bildfrage" color={c.primary} bg={c.primarySoft} />}
      </View>

      {q.media?.kind === 'sign' && <SignImage code={q.media.code} />}
      {q.media?.kind === 'scene' && <SceneBox description={q.media.description} />}

      <T v="h2" style={{ lineHeight: 28 }}>{q.stem}</T>

      {q.format === 'choice' ? (
        <View style={{ gap: space.sm }}>
          <T v="small" color={c.textFaint}>Eine oder mehrere Antworten sind richtig.</T>
          {optionOrder.map((id) => {
            const o = q.options.find((x) => x.id === id);
            if (!o) return null;
            const isHidden = hidden.includes(id);
            const isSel = selected.includes(id);
            let border = isSel ? c.primary : c.cardBorder;
            let bg = isSel ? c.primarySoft : c.card;
            let mark: 'check' | 'close' | null = isSel ? 'check' : null;
            if (reveal) {
              if (o.correct) { border = c.success; bg = c.successSoft; mark = 'check'; }
              else if (isSel) { border = c.danger; bg = c.dangerSoft; mark = 'close'; }
              else { border = c.cardBorder; bg = c.card; mark = null; }
            }
            return (
              <Pressable
                key={id}
                onPress={() => !isHidden && toggle(id)}
                disabled={isHidden || reveal}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSel, disabled: isHidden }}
                accessibilityLabel={o.text + (reveal ? (o.correct ? ', richtig' : ', falsch') : '')}
                style={({ pressed }) => ({
                  flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md,
                  borderWidth: 2, borderColor: border, backgroundColor: bg, opacity: isHidden ? 0.3 : pressed ? 0.85 : 1
                })}
              >
                <View style={{ width: 26, height: 26, borderRadius: 7, borderWidth: 2, borderColor: mark ? 'transparent' : c.textFaint, backgroundColor: mark === 'close' ? c.danger : mark ? (reveal ? c.success : c.primary) : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  {mark && <Icon name={mark} size={16} color="#fff" />}
                </View>
                <T style={{ flex: 1, textDecorationLine: isHidden ? 'line-through' : 'none' }}>{o.text}</T>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, borderWidth: 2, borderColor: reveal ? (correct ? c.success : c.danger) : c.primary, borderRadius: radius.md, paddingHorizontal: space.lg, backgroundColor: c.card }}>
            <TextInput
              value={answer?.kind === 'number' ? answer.raw : ''}
              onChangeText={(raw) => !reveal && onChange({ kind: 'number', raw })}
              editable={!reveal}
              keyboardType="decimal-pad"
              placeholder="Zahl eingeben"
              placeholderTextColor={c.textFaint}
              accessibilityLabel={`Antwort in ${q.answer.unit}`}
              style={{ flex: 1, color: c.text, fontSize: 22, fontWeight: '700', paddingVertical: space.md }}
            />
            <T v="h3" color={c.textMuted}>{q.answer.unit}</T>
          </View>
          {reveal && !correct && <T color={c.success}>Richtig wäre: {q.answer.value.toLocaleString('de-DE')} {q.answer.unit}</T>}
        </View>
      )}

      {reveal && (
        <View style={{ borderRadius: radius.md, padding: space.lg, gap: space.sm, backgroundColor: c.cardRaised, borderLeftWidth: 4, borderLeftColor: correct ? c.success : c.warn }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Icon name="bulb" size={18} color={c.coin} />
            <T v="h3">{correct ? 'Richtig!' : 'Gut zu wissen'}</T>
          </View>
          <T color={c.textMuted} style={{ lineHeight: 22 }}>{q.explanation}</T>
          <T v="tiny" color={c.textFaint}>Quelle: {q.sources.map(formatSource).join(' · ')}</T>
        </View>
      )}
    </View>
  );
}

export const hasAnswer = (q: Question, a: Answer | null) =>
  !!a && (q.format === 'choice' ? a.kind === 'choice' && a.selected.length > 0 : a.kind === 'number' && a.raw.trim().length > 0);
