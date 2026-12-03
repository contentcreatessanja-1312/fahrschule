import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { Icon } from '@/ui/Icon';
import { Coin } from '@/ui/components';

/**
 * Coin-Effekt aus dem Shop: Goldregen (fallende Coins) oder Funkenflug (Funken nach außen).
 * Kurz, rein dekorativ, blockiert keine Eingaben.
 */
export function CoinBurst({ fx, trigger }: { fx: string | null; trigger: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!fx || !trigger) return;
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: false }).start();
  }, [fx, trigger, anim]);
  if (!fx || !trigger) return null;
  const n = 8;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 0, alignItems: 'center' }}>
      {Array.from({ length: n }, (_, i) => {
        const angle = (i / n) * Math.PI * 2;
        const rain = fx === 'coinfx_goldregen';
        const x = rain ? (i - n / 2) * 34 : Math.cos(angle) * 110;
        const y0 = rain ? -40 - (i % 3) * 30 : 0;
        const y1 = rain ? 260 + (i % 4) * 40 : Math.sin(angle) * 110;
        return (
          <Animated.View key={i} style={{
            position: 'absolute', top: 120,
            opacity: anim.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }),
            transform: [
              { translateX: rain ? x : anim.interpolate({ inputRange: [0, 1], outputRange: [0, x] }) },
              { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y0, y1] }) },
              { scale: anim.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.4, 1, 0.8] }) }
            ]
          }}>
            {rain ? <Coin size={22} /> : <Icon name="sparkle" size={22} color="#ffd34d" />}
          </Animated.View>
        );
      })}
    </View>
  );
}
