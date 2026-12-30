import type { PressableStateCallbackType, ViewStyle } from 'react-native';

export type PressState = PressableStateCallbackType & { /** Only on the web. */ hovered?: boolean };

/** What everything that can be pressed does under a finger, and under the pointer when it says a colour. */
export const pressStyle = ({ pressed, hovered }: PressState, hover?: string): ViewStyle => ({
  ...((hovered || pressed) && hover && { backgroundColor: hover }),
  ...(pressed && { transform: [{ scale: 0.98 }] }),
});
