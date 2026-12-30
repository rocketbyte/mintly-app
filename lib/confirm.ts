import { Alert, Platform } from 'react-native';
import { useAppStore } from '@/store';

/**
 * Asks before something that cannot be undone. Phones have their own question;
 * on the web the app draws one (`components/ConfirmQuestion`).
 */
export function confirmDestructive(
  message: string,
  confirmLabel: string,
  cancelLabel: string,
  onConfirm: () => void,
): void {
  if (Platform.OS === 'web') {
    useAppStore.getState().setConfirmation({ message, confirmLabel, cancelLabel, onConfirm });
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
