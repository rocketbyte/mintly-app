import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface RefreshIconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

/** Circular-arrows "refresh" glyph (Feather refresh-cw). */
export function RefreshIcon({ size = 18, color = '#0C8A62', strokeWidth = 1.8 }: RefreshIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M23 4v6h-6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M1 20v-6h6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path
        d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
