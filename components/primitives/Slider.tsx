import { useRef } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { radius, TOUCH } from '@/constants/theme';
import { gradient } from '@/lib/gradient';
import { amountAt, amountByKey, sliderStep } from '@/lib/slider';
import { useTheme } from '@/lib/theme';

const THUMB = 24;
/** Less than this sideways can still be a finger that scrolls the page. */
const SLOP = 4;

interface SliderProps {
  /** What it chooses, for screen readers. */
  label: string;
  value: number;
  /** The amount at its end. */
  end: number;
  onChange: (value: number) => void;
  /** An amount in words, read as its value. */
  format: (amount: number) => string;
  color: string;
  /** An amount marked on the track, such as what is already spent. */
  mark?: number;
  /** The colours along its track, for one that chooses a colour. */
  track?: string;
  /** How far an arrow key moves; about one part in a hundred without it. */
  step?: number;
  disabled?: boolean;
}

/** Chooses an amount with a finger, the mouse, the arrows, Home and End, or a screen reader. */
export function Slider({ label, value, end, onChange, format, color, mark = 0, track, step: ownStep, disabled = false }: SliderProps) {
  const theme = useTheme();
  const width = useRef(0);
  const start = useRef({ x: 0, pageX: 0, isDragging: false });
  const step = ownStep ?? sliderStep(end);
  const partOf = (amount: number) => (end > 0 ? Math.min(1, Math.max(0, amount / end)) : 0);

  // The thumb stays inside, so its middle runs from half a thumb to the end minus half a thumb.
  const choose = (x: number) => {
    const way = width.current - THUMB;
    if (way > 0 && end > 0) onChange(amountAt((x - THUMB / 2) / way, end, step));
  };
  const touch = ({ nativeEvent: { locationX, pageX } }: GestureResponderEvent) => {
    start.current = { x: locationX, pageX, isDragging: false };
  };
  const drag = ({ nativeEvent: { pageX } }: GestureResponderEvent) => {
    const moved = pageX - start.current.pageX;
    if (Math.abs(moved) > SLOP) start.current.isDragging = true;
    if (start.current.isDragging) choose(start.current.x + moved);
  };
  const byKey = (key: string) => {
    const next = amountByKey(key, value, end, step);
    if (next !== null && next !== value) onChange(next);
    return next !== null;
  };
  /** Where an amount is, with the thumb inside the track. */
  const place = (amount: number) => ({ left: `${partOf(amount) * 100}%` as const, marginLeft: -THUMB * partOf(amount) });

  return (
    <View
      accessible
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-disabled={disabled}
      aria-valuemin={0}
      aria-valuemax={Math.round(end)}
      aria-valuenow={Math.round(value)}
      aria-valuetext={format(value)}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) => !disabled && byKey(nativeEvent.actionName === 'increment' ? 'ArrowUp' : 'ArrowDown')}
      onLayout={(event) => {
        width.current = event.nativeEvent.layout.width;
      }}
      onStartShouldSetResponder={() => !disabled}
      onMoveShouldSetResponder={() => !disabled}
      // Once it moves sideways the page may not take the finger away.
      onResponderTerminationRequest={() => !start.current.isDragging}
      onResponderGrant={touch}
      onResponderMove={drag}
      onResponderRelease={() => {
        if (!start.current.isDragging) choose(start.current.x);
      }}
      {...{
        onKeyDown: (event: { nativeEvent: { key: string }; preventDefault: () => void }) => {
          if (!disabled && byKey(event.nativeEvent.key)) event.preventDefault();
        },
      }}
      style={[styles.slider, !disabled && styles.live]}
    >
      <View pointerEvents="none" style={[styles.track, track ? [styles.tall, gradient(track)] : { backgroundColor: theme.track }]}>
        {!track && <View style={[styles.fill, { width: `${partOf(value) * 100}%`, backgroundColor: color }]} />}
      </View>
      {mark > 0 && (
        <View pointerEvents="none" style={[styles.place, place(mark)]}>
          <View style={[styles.mark, { backgroundColor: theme.ink, borderColor: theme.card }]} />
        </View>
      )}
      <View pointerEvents="none" style={[styles.place, place(value)]}>
        <View style={[disabled ? styles.still : styles.thumb, { backgroundColor: color, borderColor: theme.card, boxShadow: disabled ? undefined : '0 1px 4px rgba(0,0,0,0.25)' }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slider: { height: TOUCH, justifyContent: 'center', borderRadius: radius.tile },
  // Moving sideways chooses; up and down still scrolls the page.
  live: { touchAction: 'pan-y', cursor: 'pointer', userSelect: 'none' } as object,
  track: { height: 8, borderRadius: radius.full, overflow: 'hidden' },
  tall: { height: THUMB },
  fill: { height: 8, borderRadius: radius.full },
  place: { position: 'absolute', width: THUMB, height: THUMB, alignItems: 'center', justifyContent: 'center' },
  mark: { width: 5, height: 18, borderRadius: 3, borderWidth: 1 },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.full,
    borderWidth: 3,
  },
  still: { width: 14, height: 14, borderRadius: radius.full, borderWidth: 2 },
});
