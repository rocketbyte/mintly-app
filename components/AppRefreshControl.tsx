import React from 'react';
import { RefreshControl, ScrollView, type ScrollViewProps } from 'react-native';

import { useThemeColors } from '@/constants/theme';
import { useAppStore } from '@/store';
import { useRefresh } from '@/hooks/use-refresh';

/**
 * A themed pull-to-refresh control wired to {@link useRefresh}. List-based screens
 * (`SectionList`/`FlatList`) pass it via the `refreshControl` prop:
 *
 *   <SectionList refreshControl={useRefreshControl()} ... />
 *
 * The spinner and label use the brand accent and the active light/dark theme.
 * On web `RefreshControl` is inert, so this is a no-op there.
 */
export function useRefreshControl() {
  const isDark = useAppStore((s) => s.isDark);
  const t = useThemeColors(isDark);
  const { refreshing, onRefresh } = useRefresh();

  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={t.accent}
      colors={[t.accent]}
      progressBackgroundColor={t.card}
      title={refreshing ? 'Refreshing…' : 'Pull to refresh'}
      titleColor={t.dim}
    />
  );
}

/**
 * Drop-in `ScrollView` with pull-to-refresh already attached. This is the default
 * scroll container for new screens — using it is all a new screen needs to get a
 * working pull-to-refresh.
 */
export function RefreshableScrollView(props: ScrollViewProps) {
  return <ScrollView {...props} refreshControl={useRefreshControl()} />;
}
