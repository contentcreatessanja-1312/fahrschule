import Svg, { Circle, Path, Rect } from 'react-native-svg';

/** Kleiner eigener Icon-Satz (Linien-Icons, 24er Raster), damit keine Icon-Schrift geladen werden muss. */
export type IconName =
  | 'home' | 'book' | 'brain' | 'chart' | 'more' | 'flame' | 'star' | 'shield' | 'calendar' | 'clock'
  | 'target' | 'arrow' | 'check' | 'close' | 'lock' | 'heart' | 'bulb' | 'doc' | 'bag' | 'bolt' | 'trophy' | 'back' | 'sign'
  | 'skip' | 'game' | 'mentor' | 'palette' | 'gift' | 'plus' | 'sparkle' | 'info' | 'retry' | 'play';

export function Icon({ name, size = 22, color = '#fff', fill }: { name: IconName; size?: number; color?: string; fill?: string }) {
  const p = { stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && <Path {...p} fill={fill ?? 'none'} d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />}
      {name === 'book' && <Path {...p} d="M3 5c3-1.5 6-1.5 9 0v15c-3-1.5-6-1.5-9 0zM21 5c-3-1.5-6-1.5-9 0v15c3-1.5 6-1.5 9 0z" />}
      {name === 'brain' && <Path {...p} d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1M9 9h3M12 13H9M15 9h-3M12 14h3" />}
      {name === 'chart' && <Path {...p} d="M5 20V12M10 20V7M15 20v-9M20 20V4" />}
      {name === 'more' && (<><Circle cx="5" cy="12" r="1.8" fill={color} /><Circle cx="12" cy="12" r="1.8" fill={color} /><Circle cx="19" cy="12" r="1.8" fill={color} /></>)}
      {name === 'flame' && <Path stroke="none" fill={color} d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.5-5 3-6 0 2 1 3.5 2.5 3.5C11 9 10 6 12 2z" />}
      {name === 'star' && <Path stroke="none" fill={color} d="m12 2 3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z" />}
      {name === 'shield' && <Path {...p} d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM8.5 12l2.5 2.5 4.5-5" />}
      {name === 'calendar' && (<><Rect {...p} x="3" y="5" width="18" height="16" rx="2" /><Path {...p} d="M3 10h18M8 3v4M16 3v4" /></>)}
      {name === 'clock' && (<><Circle {...p} cx="12" cy="12" r="9" /><Path {...p} d="M12 7v5l3 2" /></>)}
      {name === 'target' && (<><Circle {...p} cx="12" cy="12" r="9" /><Circle {...p} cx="12" cy="12" r="5" /><Circle cx="12" cy="12" r="1.5" fill={color} /></>)}
      {name === 'arrow' && <Path {...p} d="M5 12h14M13 6l6 6-6 6" />}
      {name === 'back' && <Path {...p} d="M19 12H5M11 6l-6 6 6 6" />}
      {name === 'check' && <Path {...p} strokeWidth={2.6} d="m5 12.5 4.5 4.5L19 7.5" />}
      {name === 'close' && <Path {...p} strokeWidth={2.6} d="M6 6l12 12M18 6 6 18" />}
      {name === 'lock' && (<><Rect {...p} x="5" y="11" width="14" height="10" rx="2" /><Path {...p} d="M8 11V8a4 4 0 0 1 8 0v3" /></>)}
      {name === 'heart' && <Path stroke="none" fill={color} d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z" />}
      {name === 'bulb' && <Path {...p} d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 11c.6.5 1 1.3 1 2h5c0-.7.4-1.5 1-2A6 6 0 0 0 12 3z" />}
      {name === 'doc' && <Path {...p} d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4" />}
      {name === 'bag' && <Path {...p} d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2" />}
      {name === 'bolt' && <Path stroke="none" fill={color} d="M13 2 4 14h7l-1 8 9-12h-7z" />}
      {name === 'trophy' && <Path {...p} d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4c0 3 2 5 4 5M16 6h4c0 3-2 5-4 5M12 13v4M8 21h8M9 17h6v4H9z" />}
      {name === 'sign' && <Path {...p} d="M12 3 21 19H3zM12 9v5M12 16.5v.5" />}
      {name === 'skip' && <Path {...p} d="M4 6l7 6-7 6zM12 6l7 6-7 6zM21 5v14" />}
      {name === 'game' && (<><Path {...p} d="M7 8h10a4 4 0 0 1 4 4l-1 5a2.5 2.5 0 0 1-4.3 1.2L14 16h-4l-1.7 2.2A2.5 2.5 0 0 1 4 17l-1-5a4 4 0 0 1 4-4z" /><Path {...p} d="M8 11v3M6.5 12.5h3" /><Circle cx="15.5" cy="11.5" r="1" fill={color} /><Circle cx="17.5" cy="13.5" r="1" fill={color} /></>)}
      {name === 'mentor' && (<><Circle {...p} cx="9" cy="8" r="3.5" /><Path {...p} d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M15 4h6v5h-3l-2 2V9h-1z" /></>)}
      {name === 'palette' && (<><Path {...p} d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z" /><Circle cx="7.5" cy="11" r="1.3" fill={color} /><Circle cx="10.5" cy="7" r="1.3" fill={color} /><Circle cx="15" cy="7.5" r="1.3" fill={color} /></>)}
      {name === 'play' && <><Path {...p} d="M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" /><Path {...p} d="M10 8.5v7l6-3.5z" /></>}
      {name === 'gift' && <Path {...p} d="M4 10h16v11H4zM3 7h18v3H3zM12 7v14M12 7c-1-3-5-4-5-1.5S10 7 12 7zM12 7c1-3 5-4 5-1.5S14 7 12 7z" />}
      {name === 'plus' && <Path {...p} strokeWidth={2.8} d="M12 5v14M5 12h14" />}
      {name === 'sparkle' && <Path stroke="none" fill={color} d="M12 2l2 6.5L20.5 11 14 13.5 12 20l-2-6.5L3.5 11 10 8.5zM19 2l.8 2.2L22 5l-2.2.8L19 8l-.8-2.2L16 5l2.2-.8z" />}
      {name === 'info' && (<><Circle {...p} cx="12" cy="12" r="9" /><Path {...p} d="M12 11v6M12 7.5v.5" /></>)}
      {name === 'retry' && <Path {...p} d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5" />}
    </Svg>
  );
}
