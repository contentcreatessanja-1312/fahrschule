import { ACHIEVEMENTS } from '@fahrschule/core';
import { View } from 'react-native';
import { Header } from '@/features/Header';
import { useGoBack } from '@/features/nav';
import { useStore } from '@/state/store';
import { Icon } from '@/ui/Icon';
import { Card, Coin, Screen, T } from '@/ui/components';
import { space } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

export default function Achievements() {
  const goBack = useGoBack();
  const { state } = useStore();
  const { c } = useTheme();
  const count = Object.keys(state.achievements).length;
  return (
    <Screen>
      <Header title="Abzeichen" onClose={goBack} icon="back" />
      <T color={c.textMuted}>{count} von {ACHIEVEMENTS.length} freigeschaltet</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        {ACHIEVEMENTS.map((a) => {
          const at = state.achievements[a.id];
          return (
            <Card key={a.id} style={{ flexGrow: 1, flexBasis: 150, alignItems: 'center', gap: 6, opacity: at ? 1 : 0.55 }} accessibilityLabel={`${a.name}, ${at ? 'freigeschaltet' : 'gesperrt'}`}>
              <View style={{ width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: at ? c.coinSoft : c.cardRaised }}>
                <Icon name={at ? 'trophy' : 'lock'} size={28} color={at ? c.coin : c.textFaint} />
              </View>
              <T v="h3" style={{ textAlign: 'center' }}>{a.name}</T>
              <T v="small" color={c.textMuted} style={{ textAlign: 'center' }}>{a.description}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Coin size={16} /><T v="small" color={c.coin}>{a.coins}</T></View>
              {at && <T v="tiny" color={c.textFaint}>{new Date(at).toLocaleDateString('de-DE')}</T>}
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}
