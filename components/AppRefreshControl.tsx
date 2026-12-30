import { RefreshControl } from 'react-native';
import { useRefresh } from '@/hooks/use-refresh';
import { useTheme } from '@/lib/theme';

/** Pull-to-refresh for a scrolling screen. Browsers have no such gesture, so it does nothing there. */
export function useRefreshControl() {
  const theme = useTheme();
  const { refreshing, onRefresh } = useRefresh();
  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={theme.accentFill}
      colors={[theme.accentFill]}
      progressBackgroundColor={theme.card}
    />
  );
}
