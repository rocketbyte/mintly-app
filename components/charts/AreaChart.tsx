import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { Colors } from '../../constants/colors';

interface AreaChartProps {
  points: number[];
  width?: number;
  height?: number;
  color?: string;
  fill?: string;
}

export const AreaChart: React.FC<AreaChartProps> = ({
  points,
  width = 300,
  height = 80,
  color = Colors.accent,
  fill = 'rgba(139,111,71,0.12)',
}) => {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const step = width / (points.length - 1);

  const pts = points.map((p, i) => ({
    x: i * step,
    y: height - ((p - min) / range) * (height - 8) - 4,
  }));

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`;

  return (
    <Svg width={width} height={height}>
      <Path d={areaPath} fill={fill} />
      <Path d={linePath} stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};
