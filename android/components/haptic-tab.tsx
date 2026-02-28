import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { GestureResponderEvent, Pressable } from 'react-native';

export function HapticTab(props: BottomTabBarButtonProps) {
  const { onPress, onLongPress, style, children } = props;
  return (
    <Pressable
      onPress={(ev: GestureResponderEvent) => {
        if (process.env.EXPO_OS === 'ios') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPress?.(ev);
      }}
      onLongPress={(ev: GestureResponderEvent) => onLongPress?.(ev)}
      style={style as any}
    >
      {children}
    </Pressable>
  );
}
