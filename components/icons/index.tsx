import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface StrokeIconProps {
  color?: string;
  size?: number;
}

interface FillIconProps {
  size?: number;
}

export const PasskeyIcon = ({ color = '#fff', size = 18 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="7" cy="12" r="4" />
    <Path d="M11 12h9M17 12v3M14 12v2" />
  </Svg>
);

export const FaceIDIcon = ({ color = '#fff', size = 32 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4 9V5h4M28 9V5h-4M4 23v4h4M28 23v4h-4" />
    <Path d="M12 13v2M20 13v2M16 12v5l-1.5 1M12 21c1.5 1 2.5 1.5 4 1.5S18.5 22 20 21" />
  </Svg>
);

export const SparkleIcon = ({ color = '#fff', size = 18 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
    <Path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3" />
  </Svg>
);

export const CheckIcon = ({ color = '#fff', size = 28 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M20 6L9 17l-5-5" />
  </Svg>
);

export const MailIcon = ({ color = '#64766D', size = 16 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <Path d="M22 6l-10 7L2 6" />
  </Svg>
);

export const WalletIcon = ({ color = '#64766D', size = 14 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z" />
    <Path d="M16 3l-4 4-4-4" />
    <Circle cx="17" cy="14" r="1" fill={color} />
  </Svg>
);

export const CardIcon = ({ color = '#64766D', size = 16 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <Rect x={2} y={5} width={20} height={14} rx={2} />
    <Path d="M2 10h20M6 15h4" />
  </Svg>
);

export const TrashIcon = ({ color = '#64766D', size = 16 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 6h18" />
    <Path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <Path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <Path d="M10 11v6M14 11v6" />
  </Svg>
);

export const AppleIcon = ({ size = 18 }: FillIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#fff" d="M17.5 12.6c0-2.7 2.2-4 2.3-4-1.3-1.8-3.2-2.1-3.9-2.1-1.7-.2-3.2 1-4.1 1-.9 0-2.2-1-3.6-.9-1.8 0-3.6 1.1-4.5 2.7-2 3.3-.5 8.3 1.4 11 .9 1.3 2 2.8 3.5 2.7 1.4-.1 1.9-.9 3.6-.9 1.6 0 2.2.9 3.6.9 1.5 0 2.5-1.3 3.4-2.7 1-1.5 1.5-3 1.5-3.1 0 0-3-1.1-3-4.6zm-2.6-8.5c.8-.9 1.3-2.2 1.1-3.5-1.1 0-2.5.7-3.3 1.6-.7.8-1.3 2.1-1.2 3.4 1.3.1 2.6-.6 3.4-1.5z" />
  </Svg>
);

export const PlusIcon = ({ color = '#fff', size = 22 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M12 5v14M5 12h14" />
  </Svg>
);

export const MoreIcon = ({ color = '#64766D', size = 18 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="12" cy="5" r="1.4" fill={color} stroke="none" />
    <Circle cx="12" cy="12" r="1.4" fill={color} stroke="none" />
    <Circle cx="12" cy="19" r="1.4" fill={color} stroke="none" />
  </Svg>
);

/** Pin / thumbtack — marks a transaction as a recurring fixed expense. */
export const PinIcon = ({ color = '#64766D', size = 16 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M9 4h6l-1 5 3 3v2H7v-2l3-3-1-5z" />
    <Path d="M12 14v6" />
  </Svg>
);

/** Info — circled "i", used in the option explanation sheet. */
export const InfoIcon = ({ color = '#64766D', size = 20 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="12" cy="12" r="9" />
    <Path d="M12 11v5" />
    <Circle cx="12" cy="7.6" r="0.9" fill={color} stroke="none" />
  </Svg>
);

/** Repeat / loop — marks a transaction as recurrent (re-created monthly). */
export const RepeatIcon = ({ color = '#64766D', size = 16 }: StrokeIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M17 1l4 4-4 4" />
    <Path d="M3 11V9a4 4 0 0 1 4-4h14" />
    <Path d="M7 23l-4-4 4-4" />
    <Path d="M21 13v2a4 4 0 0 1-4 4H3" />
  </Svg>
);

export const GoogleIcon = ({ size = 18 }: FillIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.6c-.2 1.3-1 2.4-2 3.1v2.6h3.3c1.9-1.8 3-4.4 3-7.5z" />
    <Path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.7-5.6-4.1H3v2.6C4.7 19.8 8.1 22 12 22z" />
    <Path fill="#FBBC05" d="M6.4 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H3C2.4 8.9 2 10.4 2 12s.4 3.1 1 4.4l3.4-2.6z" />
    <Path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 3.1 14.7 2 12 2 8.1 2 4.7 4.2 3 7.6l3.4 2.6C7.2 7.8 9.4 6.1 12 6.1z" />
  </Svg>
);

export const MicrosoftIcon = ({ size = 18 }: FillIconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="2" y="2" width="9" height="9" fill="#F25022" />
    <Rect x="13" y="2" width="9" height="9" fill="#7FBA00" />
    <Rect x="2" y="13" width="9" height="9" fill="#00A4EF" />
    <Rect x="13" y="13" width="9" height="9" fill="#FFB900" />
  </Svg>
);
