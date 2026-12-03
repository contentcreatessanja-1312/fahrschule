import { useStore } from '@/state/store';
import { AVATARS, BACKGROUND_GLOW, PALETTES, type Palette } from './theme';

/** Aktive Farben inkl. im Shop ausgerüstetem Theme, Avatar und Hintergrund. */
export function useTheme(): { c: Palette; avatar: string; glow: string } {
  const { equipped } = useStore().state.wallet;
  const c = PALETTES[equipped.theme ?? 'default'] ?? (PALETTES.default as Palette);
  return {
    c,
    avatar: AVATARS[equipped.avatar ?? 'default'] ?? '🚗',
    glow: BACKGROUND_GLOW[equipped.background ?? ''] ?? c.bgGlow
  };
}
