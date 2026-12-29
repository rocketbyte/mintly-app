/**
 * Keeps only digits and a single decimal point, with at most `decimals` after it. Where
 * the device writes decimals with a comma, its keypad may offer nothing else.
 */
export function sanitizeDecimal(raw: string, decimalSeparator: string | null = '.', decimals = 2): string {
  const pointed =
    decimalSeparator === ','
      ? (/^\d{1,3}(\.\d{3})+,/.test(raw) ? raw.replace(/\./g, '') : raw).replace(/,/g, '.')
      : raw;
  const cleaned = pointed.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length === 1) return parts[0];
  return `${parts[0]}.${parts.slice(1).join('').slice(0, decimals)}`;
}
