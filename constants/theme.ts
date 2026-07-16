import { Colors } from './colors';

export const useThemeColors = (dark: boolean) => ({
  bg:     dark ? Colors.backgroundDark : Colors.background,
  card:   dark ? Colors.cardDark       : Colors.card,
  ink:    dark ? Colors.inkDark        : Colors.ink,
  dim:    dark ? Colors.mutedDark      : Colors.muted,
  hair:   dark ? Colors.hairDark       : Colors.hair,
  field:  dark ? Colors.fieldDark      : Colors.field,
  track:  dark ? Colors.trackDark      : Colors.track,
  accent: Colors.accent,
  accentTint: dark ? Colors.accentTintDark : Colors.accentTint,
  pos:    Colors.pos,
  neg:    Colors.neg,
  negBg:  dark ? Colors.negTintDark     : Colors.negTint,
  warn:   Colors.warning,
  warnBg: dark ? Colors.warningTintDark : Colors.warningTint,
  info:   Colors.info,
  aiBg:   dark ? Colors.aiBgDark       : Colors.aiBg,
  aiBorder: dark ? Colors.aiBorderDark : Colors.aiBorder,
  dark,
});

export type Theme = ReturnType<typeof useThemeColors>;
