import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Icon, type IconName } from '@/ui/Icon';
import { T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

/** Kopfzeile für Vollbild-Seiten (Quiz, Prüfung, Shop …) mit Schließen- bzw. Zurück-Knopf. */
export function Header({ title, onClose, right, icon = 'close' }: { title: string; onClose: () => void; right?: ReactNode; icon?: IconName }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={icon === 'back' ? 'Zurück' : 'Schließen'} hitSlop={8}
        style={({ pressed }) => ({ width: 40, height: 40, borderRadius: 20, backgroundColor: c.cardRaised, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
        <Icon name={icon} size={18} color={c.textMuted} />
      </Pressable>
      <T v="h3" style={{ flex: 1 }} numberOfLines={1}>{title}</T>
      {right}
    </View>
  );
}
