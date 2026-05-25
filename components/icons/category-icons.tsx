import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { CategoryKey } from '@/constants/categories';

interface IconProps {
  color?: string;
  size?: number;
}

const baseProps = (color: string) => ({
  fill: 'none' as const,
  stroke: color,
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export const FoodIcon = ({ color = '#1A1815', size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...baseProps(color)}>
    <Path d="M7 3v7c0 1.1.9 2 2 2v9" />
    <Path d="M5 3v5M9 3v5" />
    <Path d="M17 3c-1.5 0-2.5 2.2-2.5 5 0 2 .8 3.2 2 3.6V21" />
  </Svg>
);

export const GroceriesIcon = ({ color = '#1A1815', size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...baseProps(color)}>
    <Path d="M3 4h2.2l2.5 11.2a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.5L20.7 8H6.3" />
    <Circle cx="10" cy="20" r="1.2" />
    <Circle cx="17" cy="20" r="1.2" />
  </Svg>
);

export const TransportIcon = ({ color = '#1A1815', size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...baseProps(color)}>
    <Path d="M5 14l1.6-5.3A2 2 0 0 1 8.5 7.3h7a2 2 0 0 1 1.9 1.4L19 14" />
    <Path d="M4 14h16v4a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H7v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
    <Circle cx="8" cy="16.5" r="0.9" />
    <Circle cx="16" cy="16.5" r="0.9" />
  </Svg>
);

export const ServicesIcon = ({ color = '#1A1815', size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...baseProps(color)}>
    <Path d="M13 3L5 13.5h6L10 21l9-11h-6z" />
  </Svg>
);

export const HomeIcon = ({ color = '#1A1815', size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...baseProps(color)}>
    <Path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" />
  </Svg>
);

export const HealthIcon = ({ color = '#1A1815', size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...baseProps(color)}>
    <Path d="M14 3h-4a1 1 0 0 0-1 1v5H4a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h5v5a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-5h5a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1h-5V4a1 1 0 0 0-1-1z" />
  </Svg>
);

export const EntertainmentIcon = ({ color = '#1A1815', size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...baseProps(color)}>
    <Rect x="3" y="5" width="18" height="14" rx="2" />
    <Path d="M3 9h3M3 13h3M3 17h3M18 7h3M18 11h3M18 15h3M18 19h3" />
    <Path d="M7 9v8" />
  </Svg>
);

export const ShoppingIcon = ({ color = '#1A1815', size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...baseProps(color)}>
    <Path d="M6 8h12l-1 12.2a1 1 0 0 1-1 .8H8a1 1 0 0 1-1-.8z" />
    <Path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </Svg>
);

export const IncomeIcon = ({ color = '#1A1815', size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...baseProps(color)}>
    <Path d="M3 17l6-6 4 4 8-8" />
    <Path d="M14 7h7v7" />
  </Svg>
);

export const OtherIcon = ({ color = '#1A1815', size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Circle cx="5" cy="12" r="1.4" />
    <Circle cx="12" cy="12" r="1.4" />
    <Circle cx="19" cy="12" r="1.4" />
  </Svg>
);

const ICON_MAP: Record<CategoryKey, React.FC<IconProps>> = {
  food:          FoodIcon,
  groceries:     GroceriesIcon,
  transport:     TransportIcon,
  services:      ServicesIcon,
  home:          HomeIcon,
  health:        HealthIcon,
  entertainment: EntertainmentIcon,
  shopping:      ShoppingIcon,
  income:        IncomeIcon,
  other:         OtherIcon,
};

interface CategoryIconProps extends IconProps {
  category: CategoryKey;
}

export const CategoryIcon = ({ category, color, size }: CategoryIconProps) => {
  const Icon = ICON_MAP[category] ?? OtherIcon;
  return <Icon color={color} size={size} />;
};
