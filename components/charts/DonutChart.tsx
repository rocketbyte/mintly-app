import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '@/constants/colors';

interface Segment {
  value: number;
  color: string;
  label?: string;
}

interface DonutChartProps {
  segments: Segment[];
  size?: number;
  thickness?: number;
  center?: React.ReactNode;
  /** Empty-track ring color; pass the theme `track` token for dark mode. */
  trackColor?: string;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  segments,
  size = 180,
  thickness = 22,
  center,
  trackColor = Colors.track,
}) => {
  const r = (size - thickness) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const total = segments.reduce((s, x) => s + x.value, 0);

  let offset = 0;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={cx} cy={cy} r={r} stroke={trackColor} strokeWidth={thickness} fill="none" />
        {segments.map((seg, i) => {
          const len = (seg.value / total) * circumference;
          const dash = Math.max(0, len - 2);
          const el = (
            <Circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              stroke={seg.color}
              strokeWidth={thickness}
              fill="none"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          );
          offset += len;
          return el;
        })}
      </Svg>
      {center && (
        <View
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {center}
        </View>
      )}
    </View>
  );
};
