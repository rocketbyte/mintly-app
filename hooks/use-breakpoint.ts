import { useWindowDimensions } from 'react-native';
import { useIsHydrated } from '@/hooks/use-is-hydrated';

const DESKTOP_WIDTH = 1024;

export function useBreakpoint(): { isDesktop: boolean } {
  const { width } = useWindowDimensions();
  // The pages are exported as they are on a phone.
  return { isDesktop: useIsHydrated() && width >= DESKTOP_WIDTH };
}
