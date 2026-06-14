import { Alert, Platform } from 'react-native';

/**
 * Confirms a destructive action before running it. Native uses the OS
 * `Alert.alert`; on web (where `Alert` is a no-op) it falls through to
 * `window.confirm`. Centralises the pattern used by sign-out, disconnect, etc.
 */
export function confirmDestructive(
  message: string,
  confirmLabel: string,
  cancelLabel: string,
  onConfirm: () => void,
): void {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(message)) onConfirm();
    return;
  }
  Alert.alert(
    message,
    undefined,
    [
      { text: cancelLabel, style: 'cancel' },
      { text: confirmLabel, style: 'destructive', onPress: onConfirm },
    ],
    { cancelable: true },
  );
}
