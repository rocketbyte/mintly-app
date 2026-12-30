import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, G } from 'react-native-svg';
import { DONUT_RING } from '@/components/home/skeletons';
import { motion } from '@/constants/theme';

const RING = DONUT_RING;
const GAP = 2;
/** How far beside the ring a finger still means it. */
const REACH = 12;
/** What fits in the hole without touching the ring. */
export const holeOf = (size: number) => size - 2 * RING - 4;

export interface DonutPart {
  key: string;
  amount: number;
  color: string;
}

interface DonutProps {
  size: number;
  parts: DonutPart[];
  selected: string | null;
  onSelect: (key: string) => void;
  /** In the middle. */
  children: ReactNode;
}

/** How much of the ring is drawn, from 0 to 1. It is drawn once, when it appears. */
function useDrawn(): number {
  const isStill = useReducedMotion();
  const [drawn, setDrawn] = useState(isStill ? 1 : 0);
  useEffect(() => {
    if (isStill) return;
    let frame = 0;
    let start: number | null = null;
    const step = (now: number) => {
      start ??= now;
      const part = Math.min(1, (now - start) / motion.grow);
      setDrawn(1 - (1 - part) ** 3);
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [isStill]);
  return isStill ? 1 : drawn;
}

/** The parts of a whole as a ring. It is a picture for the eyes and a shortcut for the finger; its legend is the control. */
export function Donut({ size, parts, selected, onSelect, children }: DonutProps) {
  const middle = size / 2;
  const radius = (size - RING) / 2;
  const around = 2 * Math.PI * radius;
  const drawn = useDrawn() * around;
  const total = parts.reduce((sum, { amount }) => sum + amount, 0);
  const arcs = parts.map((part, index) => ({
    ...part,
    start: (parts.slice(0, index).reduce((sum, { amount }) => sum + amount, 0) / total) * around,
    length: (part.amount / total) * around,
  }));
  const gap = parts.length > 1 ? GAP : 0;

  const pick = ({ nativeEvent: { locationX, locationY } }: GestureResponderEvent) => {
    const [x, y] = [locationX - middle, locationY - middle];
    if (Math.abs(Math.hypot(x, y) - radius) > RING / 2 + REACH) return;
    // Clockwise from the top, as it is drawn.
    const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
    const arc = arcs.find(({ start, length }) => turn * around < start + length) ?? arcs[arcs.length - 1];
    onSelect(arc.key);
  };

  return (
    <View aria-hidden onStartShouldSetResponder={() => true} onResponderRelease={pick} style={[styles.ring, { width: size, height: size }]}>
      <View pointerEvents="none">
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <G transform={`rotate(-90 ${middle} ${middle})`}>
            {arcs.map(({ key, color, start, length }) => {
              const shown = Math.max(0, Math.min(length - gap, drawn - start));
              return (
                shown > 0 && (
                  <Circle
                    key={key}
                    cx={middle}
                    cy={middle}
                    r={radius}
                    fill="none"
                    stroke={color}
                    strokeWidth={RING}
                    strokeDasharray={`${shown} ${around}`}
                    strokeDashoffset={-start}
                    opacity={selected === null || selected === key ? 1 : 0.3}
                  />
                )
              );
            })}
          </G>
        </Svg>
      </View>
      <View pointerEvents="none" style={styles.middle}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { cursor: 'pointer' } as object,
  middle: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
});
