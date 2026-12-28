import { Platform } from 'react-native';
import { router } from 'expo-router';

/** The browser's Navigation API, which TypeScript's DOM types do not include yet. */
type BrowserNavigation = { canGoBack: boolean } | undefined;

/**
 * Returns to the previous page, or to the dashboard when this page was opened
 * directly. After a refresh the router has forgotten the earlier pages but the
 * browser has not; its Navigation API only counts pages of this site.
 */
export function goBack(): void {
  if (router.canGoBack()) {
    router.back();
  } else if (Platform.OS === 'web' && (window as { navigation?: BrowserNavigation }).navigation?.canGoBack) {
    window.history.back();
  } else {
    router.replace('/(tabs)');
  }
}

/** Whether a menu entry's route is the page at `pathname`. */
export function isCurrentPage(route: string, pathname: string): boolean {
  return (route.replace('/(tabs)', '') || '/') === pathname;
}
