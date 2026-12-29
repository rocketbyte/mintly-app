import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, G } from 'react-native-svg';
import { motion } from '@/constants/theme';

const SIZE = 148;
const RING = 20;
const GAP = 2;
const MIDDLE = SIZE / 2;
const RADIUS = (SIZE - RING) / 2;
const LENGTH = 2 * Math.PI * RADIUS;
/** How far beside the ring a finger still means it. */
const REACH = 12;
/** What fits in the hole without touching the ring. */
export const DONUT_HOLE = SIZE - 2 * RING - 4;

export interface DonutPart {
  key: string;
  amount: number;
  color: string;
}

interface DonutProps {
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
      const part = Math.min(1, (now - start) / motion.slow);
      setDrawn(1 - (1 - part) ** 3);
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [isStill]);
  return isStill ? 1 : drawn;
}

/** The parts of a whole as a ring. It is a picture for the eyes and a shortcut for the finger; its legend is the control. */
export function Donut({ parts, selected, onSelect, children }: DonutProps) {
  const drawn = useDrawn() * LENGTH;
  const total = parts.reduce((sum, { amount }) => sum + amount, 0);
  const arcs = parts.map((part, index) => ({
    ...part,
    start: (parts.slice(0, index).reduce((sum, { amount }) => sum + amount, 0) / total) * LENGTH,
    length: (part.amount / total) * LENGTH,
  }));
  const gap = parts.length > 1 ? GAP : 0;

  const pick = ({ nativeEvent: { locationX, locationY } }: GestureResponderEvent) => {
    const [x, y] = [locationX - MIDDLE, locationY - MIDDLE];
    if (Math.abs(Math.hypot(x, y) - RADIUS) > RING / 2 + REACH) return;
    // Clockwise from the top, as it is drawn.
    const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
    const arc = arcs.find(({ start, length }) => turn * LENGTH < start + length) ?? arcs[arcs.length - 1];
    onSelect(arc.key);
  };

  return (
    <View aria-hidden onStartShouldSetResponder={() => true} onResponderRelease={pick} style={styles.ring}>
      <View pointerEvents="none">
        <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <G transform={`rotate(-90 ${MIDDLE} ${MIDDLE})`}>
            {arcs.map(({ key, color, start, length }) => {
              const shown = Math.max(0, Math.min(length - gap, drawn - start));
              return (
                shown > 0 && (
                  <Circle
                    key={key}
                    cx={MIDDLE}
                    cy={MIDDLE}
                    r={RADIUS}
                    fill="none"
                    stroke={color}
                    strokeWidth={RING}
                    strokeDasharray={`${shown} ${LENGTH}`}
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
  ring: { width: SIZE, height: SIZE, ...({ cursor: 'pointer' } as object) },
  middle: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
});
