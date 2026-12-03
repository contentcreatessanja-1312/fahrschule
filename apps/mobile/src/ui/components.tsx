import { signSvg } from '@fahrschule/content';
import type { ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, SvgXml } from 'react-native-svg';
import { Icon, type IconName } from './Icon';
import { font, radius, space } from './theme';
import { useTheme } from './useTheme';

/** Bildschirm-Grundgerüst: dunkler Hintergrund mit farbigem Schein oben, scrollbar, max. Breite fürs Web. */
export function Screen({ children, scroll = true, padTop = true }: { children: ReactNode; scroll?: boolean; padTop?: boolean }) {
  const { c, glow } = useTheme();
  const insets = useSafeAreaInsets();
  const top = padTop && Platform.OS !== 'web' ? insets.top : padTop ? space.lg : 0;
  const inner = <View style={[styles.inner, { paddingTop: top + space.sm }]}>{children}</View>;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View pointerEvents="none" style={[styles.glow, { backgroundColor: glow }]} />
      {scroll ? <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>{inner}</ScrollView> : inner}
    </View>
  );
}

export function Loading() {
  const { c } = useTheme();
  return <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={c.primary} /></View>;
}

export function Card({ children, style, onPress, accessibilityLabel }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string }) {
  const { c } = useTheme();
  const s = [styles.card, { backgroundColor: c.card, borderColor: c.cardBorder }, style];
  if (!onPress) return <View style={s}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel} style={({ pressed }) => [s, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }]}>
      {children}
    </Pressable>
  );
}

export function T({ children, v = 'body', color, style, numberOfLines, onPress, accessibilityRole }: { children: ReactNode; v?: keyof typeof font; color?: string; style?: StyleProp<TextStyle>; numberOfLines?: number; onPress?: () => void; accessibilityRole?: 'button' | 'link' }) {
  const { c } = useTheme();
  return <Text numberOfLines={numberOfLines} onPress={onPress} accessibilityRole={accessibilityRole ?? (onPress ? 'link' : undefined)} style={[font[v], { color: color ?? c.text }, style]}>{children}</Text>;
}

type ButtonKind = 'primary' | 'success' | 'ghost' | 'outline';
export function Button({ label, onPress, kind = 'primary', icon, disabled, style }: { label: string; onPress: () => void; kind?: ButtonKind; icon?: IconName; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  const bg = kind === 'primary' ? c.primary : kind === 'success' ? c.success : 'transparent';
  const fg = kind === 'ghost' || kind === 'outline' ? c.primary : c.onPrimary;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.button, { backgroundColor: bg, borderColor: kind === 'outline' ? c.primary : 'transparent', opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }, style]}
    >
      <Text style={[font.h3, { color: fg }]}>{label}</Text>
      {icon && <Icon name={icon} color={fg} size={20} />}
    </Pressable>
  );
}

export function ProgressBar({ value, color, height = 8 }: { value: number; color?: string; height?: number }) {
  const { c } = useTheme();
  return (
    <View style={{ height, borderRadius: height, backgroundColor: c.track, overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}>
      <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: '100%', borderRadius: height, backgroundColor: color ?? c.primary }} />
    </View>
  );
}

/** Fortschrittsring; `warnShare` färbt das Ende orange (wie im Entwurf). */
export function Ring({ value, size, stroke, color, warnShare = 0, children }: { value: number; size: number; stroke: number; color?: string; warnShare?: number; children?: ReactNode }) {
  const { c } = useTheme();
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  const main = Math.max(0, v - warnShare);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill} rotation={-90} originX={size / 2} originY={size / 2}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.track} strokeWidth={stroke} fill="none" />
        {warnShare > 0 && v > 0 && (
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.warn} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${circ * v} ${circ}`} />
        )}
        {main > 0 && <Circle cx={size / 2} cy={size / 2} r={r} stroke={color ?? c.primary} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${circ * main} ${circ}`} />}
      </Svg>
      {children}
    </View>
  );
}

export function CoinPill({ coins, onPress, compact }: { coins: number; onPress?: () => void; compact?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${coins} Coins, zum Shop`} style={[styles.coinPill, { backgroundColor: c.cardRaised, borderColor: c.cardBorder }]}>
      <Coin size={compact ? 26 : 38} />
      <View>
        <T v={compact ? 'h3' : 'h2'}>{coins.toLocaleString('de-DE')}</T>
        {!compact && <T v="small" color={c.coin}>Coins</T>}
      </View>
      {onPress && !compact && <Icon name="arrow" size={18} color={c.textMuted} />}
    </Pressable>
  );
}

export function Coin({ size = 24 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size, backgroundColor: '#f5b62a', borderWidth: size / 10, borderColor: '#c98a0c', alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="star" size={size * 0.55} color="#fff3c4" />
    </View>
  );
}

export function Pill({ label, color, bg }: { label: string; color: string; bg: string }) {
  return <View style={{ backgroundColor: bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, alignSelf: 'flex-start' }}><Text style={[font.tiny, { color }]}>{label}</Text></View>;
}

export function IconBubble({ name, color, bg, size = 44 }: { name: IconName; color: string; bg: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Icon name={name} color={color} size={size * 0.5} /></View>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return <View style={styles.sectionTitle}><T v="h3">{children}</T>{right}</View>;
}

/** Avatar mit optionalem Shop-Rahmen. */
export function Avatar({ size = 56 }: { size?: number }) {
  const { c, avatar, frame } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: frame ? 3 : 2, borderColor: frame ?? c.primary, backgroundColor: c.cardRaised, alignItems: 'center', justifyContent: 'center', ...(frame ? { shadowColor: frame, shadowOpacity: 0.8, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } } : {}) }}>
      <Text style={{ fontSize: size * 0.5 }}>{avatar}</Text>
    </View>
  );
}

/** Verkehrszeichen aus dem eigenen Zeichensatz. */
export function SignImage({ code, size = 140 }: { code: string; size?: number }) {
  const xml = signSvg(code);
  if (!xml) return null;
  return (
    <View style={{ alignSelf: 'center', padding: 12, borderRadius: radius.md, backgroundColor: '#e9edf5' }} accessible accessibilityRole="image" accessibilityLabel="Verkehrszeichen">
      <SvgXml xml={xml} width={size} height={size} />
    </View>
  );
}

/** Situationsfrage: eigene Bildbeschreibung als Szenenkarte (Illustrationen folgen). */
export function SceneBox({ description }: { description: string }) {
  const { c } = useTheme();
  return (
    <View style={[styles.scene, { backgroundColor: c.cardRaised, borderColor: c.primarySoft }]} accessible accessibilityLabel={`Situation: ${description}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <Icon name="sign" size={18} color={c.primary} />
        <T v="tiny" color={c.primary}>SITUATION</T>
      </View>
      <T color={c.text} style={{ lineHeight: 22 }}>{description}</T>
    </View>
  );
}

export const styles = StyleSheet.create({
  inner: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: space.lg, gap: space.md },
  glow: { position: 'absolute', top: -220, left: '10%', right: '10%', height: 360, borderRadius: 400, opacity: 0.55 },
  card: { borderWidth: 1, borderRadius: radius.lg, padding: space.lg },
  button: { minHeight: 52, borderRadius: radius.md, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, paddingHorizontal: space.lg },
  coinPill: { flexDirection: 'row', alignItems: 'center', gap: space.sm, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.sm },
  scene: { borderWidth: 1, borderRadius: radius.md, padding: space.lg }
});
