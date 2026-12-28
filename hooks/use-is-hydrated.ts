import { useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * False while the page is still as it was exported, true right after and always
 * on the phone. What the export cannot know, such as the width of the screen,
 * waits for it: React discards an exported page that differs from the first draw.
 */
export const useIsHydrated = (): boolean =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
