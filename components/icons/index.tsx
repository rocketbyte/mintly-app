import Svg, { Path, Rect } from 'react-native-svg';
import { useTheme } from '@/lib/theme';
import type { Tone } from '@/constants/theme';

/** Every icon of the app: strokes on a 24-unit grid. Two paths are split by `|`. */
const PATHS = {
  // navigation
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  activity: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  plan: 'M12 3a9 9 0 1 0 9 9h-9z|M16 3.5A9 9 0 0 1 20.5 8H16z',
  /** Kualtico's mint leaf. */
  leaf: 'M6 17.5C3.5 9.5 9.5 4 20.5 4 20.5 15 14 20.5 6 17.5z|M3.5 20.5L14.5 9.5',
  bell: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9z|M10 20.5a2.2 2.2 0 0 0 4 0',
  settings:
    'M4 7h9M17 7h3M4 17h3M11 17h9|M15 4.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM9 14.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z',
  chart: 'M4 20V11M10 20V4M16 20v-6M21 20H3',
  signOut: 'M10 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5M16 16.5l4.5-4.5L16 7.5M20.5 12H10',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z|M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20.5 13A8.5 8.5 0 1 1 11 3.5 6.6 6.6 0 0 0 20.5 13z',
  // actions
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M20 6.5L9.5 17 4 11.5',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  up: 'M5 15l7-7 7 7',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z|M20.5 20.5L16 16',
  filter: 'M4 6h16M7 12h10M10 18h4',
  sort: 'M7 4v16M3.5 16.5L7 20l3.5-3.5M17 20V4M13.5 7.5L17 4l3.5 3.5',
  edit: 'M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z|M14 7l3 3',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  send: 'M12 20V5M5.5 11.5L12 5l6.5 6.5',
  stop: 'M7 7h10v10H7z',
  refresh: 'M20 5v5h-5M4 19v-5h5|M19 10a7.5 7.5 0 0 0-13.3-2.6M5 14a7.5 7.5 0 0 0 13.3 2.6',
  // things
  wallet: 'M4 6h14v3M4 6a1.5 1.5 0 0 0 0 3h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V7.5|M16 14.5h.01',
  card: 'M3 5.5h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1z|M2 10h20M6 14.5h4',
  calendar: 'M4 5h16v16H4zM4 10h16M8 2.5V7M16 2.5V7',
  mail: 'M3 5h18v14H3z|M3.5 6l8.5 7 8.5-7',
  person: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z|M4 21c.7-4 4-6 8-6s7.3 2 8 6',
  people: 'M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM2.5 20c.5-3.6 3-5.5 6.5-5.5s6 1.9 6.5 5.5|M16 5.3a3.5 3.5 0 0 1 0 6.4M18 15c2 .8 3.2 2.5 3.5 5',
  lock: 'M5 11h14v10H5z|M8 11V8a4 4 0 0 1 8 0v3',
  unlock: 'M5 11h14v10H5z|M8 11V7.5a4 4 0 0 1 7.8-1.3',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18|M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z|M12 7.5V12l3 2',
  note: 'M5 3h10l4 4v14H5zM15 3v4h4M8.5 12h7M8.5 16h5',
  pin: 'M9 4h6l-1 5 3 3v2H7v-2l3-3zM12 14v6',
  repeat: 'M17 2.5l3.5 3.5L17 9.5M20.5 6H7a3.5 3.5 0 0 0-3.5 3.5V11|M7 21.5L3.5 18 7 14.5M3.5 18H17a3.5 3.5 0 0 0 3.5-3.5V13',
  // messages
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.5M12 7.5h.01',
  warning: 'M12 4L2.5 20h19zM12 10v4.5M12 17.3h.01',
  success: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.3l2.7 2.7L16 9.5',
  offline: 'M3 3l18 18|M8.5 15.5a5 5 0 0 1 7 0M5 12a10 10 0 0 1 4-2.4M14 9.3a10 10 0 0 1 5 2.7M2 8.5a15 15 0 0 1 4-2.6M10.5 4.6A15 15 0 0 1 22 8.5M12 19.5h.01',
  // spending
  arrowUp: 'M12 19V5M6 11l6-6 6 6',
  arrowDown: 'M12 5v14M6 13l6 6 6-6',
  food: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3|M17 21v-7M17 14c-2 0-3-2-3-5s1-6 3-6z',
  groceries: 'M2.5 4h3l2.3 11.5h10.4L20.5 7.5H6.3|M9 20h.01M17 20h.01',
  transport: 'M4 16v-4l2-6h12l2 6v4zM4 12h16M4 16v3h3v-3M17 16v3h3v-3',
  travel: 'M21 3L3 10.5l7 3.5 3.5 7zM10 14l4-4',
  shopping: 'M5 8h14l1 13H4zM8.5 11V7a3.5 3.5 0 0 1 7 0v4',
  bills: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  housing: 'M4 21V9l8-6 8 6v12zM9.5 21v-7h5v7',
  health: 'M12 20.5S3.5 15.5 3.5 9.3A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2.3C20.5 15.5 12 20.5 12 20.5z',
  entertainment: 'M3 5h18v14H3zM10 9l5 3-5 3z',
  education: 'M12 5L2 10l10 5 10-5zM6 12.5V17c3.5 2.5 8.5 2.5 12 0v-4.5',
  income: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5v9M8.5 13l3.5 3.5 3.5-3.5',
  transfer: 'M4 8h15M15.5 4.5L19 8l-3.5 3.5M20 16H5M8.5 12.5L5 16l3.5 3.5',
  other: 'M3.5 8L12 3.5 20.5 8v8.5L12 21l-8.5-4.5zM3.5 8l8.5 4.5L20.5 8M12 12.5V21',
} as const;

export type IconName = keyof typeof PATHS;

export interface IconProps {
  name: IconName;
  size?: number;
  tone?: Tone;
  /** For the few places, like charts and drawn cards, that are not on a theme colour. */
  color?: string;
}

/** Decorative: whatever contains it carries the words. */
export function Icon({ name, size = 20, tone = 'ink', color }: IconProps) {
  const theme = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      {PATHS[name].split('|').map((d) => (
        <Path
          key={d}
          d={d}
          stroke={color ?? theme[tone]}
          strokeWidth={size > 28 ? 1.6 : 1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}

/** Google's mark, whose colours its brand rules fix. */
export const GoogleIcon = ({ size = 18 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <Path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.6c-.2 1.3-1 2.4-2 3.1v2.6h3.3c1.9-1.8 3-4.4 3-7.5z" />
    <Path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.7-5.6-4.1H3v2.6C4.7 19.8 8.1 22 12 22z" />
    <Path fill="#FBBC05" d="M6.4 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H3C2.4 8.9 2 10.4 2 12s.4 3.1 1 4.4l3.4-2.6z" />
    <Path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 3.1 14.7 2 12 2 8.1 2 4.7 4.2 3 7.6l3.4 2.6C7.2 7.8 9.4 6.1 12 6.1z" />
  </Svg>
);

/** The app's own mark: a mint leaf with its vein. */
export function Logo({ size = 28 }: { size?: number }) {
  const theme = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" aria-hidden>
      <Rect width={28} height={28} rx={9} fill={theme.accentFill} />
      <Path d="M7.2 18.8C5 11 10.5 6.5 21.5 6.5 21.5 17.5 16 22 7.2 18.8z" fill={theme.onAccent} />
      <Path d="M5.8 22.2L17 11" stroke={theme.onAccent} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M8.8 19.2L17 11" stroke={theme.accentFill} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}
