import { Colors } from './colors';

export const useThemeColors = (dark: boolean) => ({
  bg:     dark ? Colors.backgroundDark : Colors.background,
  card:   dark ? Colors.cardDark       : Colors.card,
  ink:    dark ? Colors.inkDark        : Colors.ink,
  dim:    dark ? Colors.mutedDark      : Colors.muted,
  hair:   dark ? Colors.hairDark       : Colors.hair,
  accent: Colors.accent,
  pos:    Colors.pos,
  neg:    Colors.neg,
  aiBg:   dark ? Colors.aiBgDark       : Colors.aiBg,
  aiBorder: dark ? Colors.aiBorderDark : Colors.aiBorder,
  dark,
});

export type Theme = ReturnType<typeof useThemeColors>;
