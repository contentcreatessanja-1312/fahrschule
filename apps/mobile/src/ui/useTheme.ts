import { useStore } from '@/state/store';
import { AVATARS, BACKGROUND_GLOW, FRAMES, PALETTES, type Palette } from './theme';

/** Aktive Farben inkl. im Shop ausgerüstetem Theme, Avatar und Hintergrund. */
export function useTheme(): { c: Palette; avatar: string; glow: string; frame: string | null; coinFx: string | null } {
  const { equipped } = useStore().state.wallet;
  const c = PALETTES[equipped.theme ?? 'default'] ?? (PALETTES.default as Palette);
  return {
    c,
    avatar: AVATARS[equipped.avatar ?? 'default'] ?? '🚗',
    glow: BACKGROUND_GLOW[equipped.background ?? ''] ?? c.bgGlow,
    frame: FRAMES[equipped.frame ?? ''] ?? null,
    coinFx: equipped.coinfx ?? null
  };
}
