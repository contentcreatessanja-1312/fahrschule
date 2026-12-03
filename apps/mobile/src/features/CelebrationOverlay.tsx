import { deriveSettings } from '@fahrschule/core';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { useStore } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Coin, T } from '@/ui/components';
import { radius, space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

/**
 * Feiert Level-Aufstiege, Abzeichen, Serien-Meilensteine und das Tagesziel als kurze Einblendung.
 * Bei „ruhig lernen“ (Onboarding) dezenter und kürzer.
 */
export function CelebrationOverlay() {
  const { celebrations, dismissCelebration, state } = useStore();
  const { c } = useTheme();
  const cur = celebrations[0];
  const anim = useRef(new Animated.Value(0)).current;
  const calm = deriveSettings(state.profile).celebration === 'dezent';

  useEffect(() => {
    if (!cur) return;
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, useNativeDriver: false, friction: 6 }).start();
    const t = setTimeout(() => dismissCelebration(cur.id), calm ? 2200 : 3500);
    return () => clearTimeout(t);
  }, [cur, anim, calm, dismissCelebration]);

  if (!cur) return null;
  const icon = cur.kind === 'level' ? 'star' : cur.kind === 'streak' ? 'flame' : cur.kind === 'goal' ? 'gift' : cur.kind === 'challenge' ? 'target' : cur.kind === 'mastery' ? 'shield' : cur.kind === 'ad' ? 'play' : 'trophy';
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', paddingTop: 48 }}>
      <Animated.View style={{ transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-120, 0] }) }, { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }], opacity: anim }}>
        <Pressable onPress={() => dismissCelebration(cur.id)} accessibilityRole="alert" accessibilityLabel={`${cur.title}. ${cur.detail}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: c.cardRaised, borderWidth: 1, borderColor: c.coin, maxWidth: 420, marginHorizontal: space.lg, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 20, elevation: 10 }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.coinSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={icon} size={26} color={c.coin} />
          </View>
          <View style={{ flexShrink: 1 }}>
            <T v="h3">{cur.title}</T>
            <T v="small" color={c.textMuted}>{cur.detail}</T>
          </View>
          {cur.coins > 0 && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Coin size={20} /><T v="h3" color={c.coin}>+{cur.coins}</T></View>}
        </Pressable>
      </Animated.View>
    </View>
  );
}
