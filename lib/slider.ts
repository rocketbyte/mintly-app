/** The arithmetic of a slider that chooses an amount between 0 and `end`. */

const inCents = (amount: number) => Math.round(amount * 100) / 100;

/** A round number near 1% of the whole way: 1, 2 or 5 by a power of ten. */
export function sliderStep(end: number): number {
  const exact = Math.max(end / 100, 0.01);
  const power = 10 ** Math.floor(Math.log10(exact));
  const near = [1, 2, 5, 10].reduce((best, n) => (Math.abs(Math.log(n * power / exact)) < Math.abs(Math.log(best * power / exact)) ? n : best));
  return inCents(near * power);
}

/** The amount at a part of the way, from 0 to 1. The end is always within reach. */
export function amountAt(part: number, end: number, step: number): number {
  if (part >= 1) return end;
  return inCents(Math.min(end, Math.max(0, Math.round((part * end) / step) * step)));
}

/** The amount a key leads to; null for a key that is not the slider's. */
export function amountByKey(key: string, value: number, end: number, step: number): number | null {
  // To the next round number, also from an exact amount that was typed.
  const move = (steps: number) => {
    const at = value / step;
    const from = steps > 0 ? Math.floor(at + 1e-9) : Math.ceil(at - 1e-9);
    return inCents(Math.min(end, Math.max(0, (from + steps) * step)));
  };
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return move(1);
    case 'ArrowLeft':
    case 'ArrowDown':
      return move(-1);
    case 'PageUp':
      return move(10);
    case 'PageDown':
      return move(-10);
    case 'Home':
      return 0;
    case 'End':
      return end;
    default:
      return null;
  }
}
