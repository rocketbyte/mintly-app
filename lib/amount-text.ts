import type { Language } from '@/lib/i18n/languages';
import { formatMoney, KNOWN_CURRENCIES, parseAmount } from '@/lib/money';

const CODES = KNOWN_CURRENCIES.join('|');
/** Signs that belong to one currency only. A bare `$` can be of several, so it stays as it is. */
const CURRENCY_OF: Record<string, string> = { RD$: 'DOP', US$: 'USD', MX$: 'MXN', COL$: 'COP', CA$: 'CAD', R$: 'BRL', '€': 'EUR', '£': 'GBP' };
const NUMBER = String.raw`\d[\d.,]*`;
/** Shortened, a percentage or part of a longer word: not an amount that can be written out. */
const NOT_MORE = String.raw`(?![\d%]|[.,]\d|\s?(?:[kKmMbB]|mil|mill\w*|thousand|million\w*)(?![\p{L}]))`;
const AMOUNTS = new RegExp(
  String.raw`(?<![\p{L}\d.,])(?<minus>[-−]\s?)?(?:(?<sign>(?:RD|US|MX|COL|CA|R)?\$|[€£]|(?:${CODES})(?=\s?[-−\d]))\s?(?<inner>[-−])?(?<after>${NUMBER}(?<![.,]))|(?<before>${NUMBER}(?<![.,]))\s?(?<code>${CODES})(?!\p{L}))${NOT_MORE}`,
  'gu',
);

/**
 * Text that a server or the assistant wrote, with its amounts as the rest of the app writes them.
 * While a text still arrives, an amount at its end can miss digits, so it waits.
 */
export function writeAmounts(text: string, language: Language, isPartial = false): string {
  return text.replace(AMOUNTS, (...match) => {
    const whole: string = match[0];
    const groups = match.at(-1) as Record<string, string | undefined>;
    const at = match.at(-3) as number;
    if (isPartial && at + whole.length === text.length) return whole;
    const { minus, sign, inner, after, before, code } = groups;
    const amount = parseAmount((after ?? before)!);
    if (amount === null) return whole;
    const value = minus || inner ? -amount : amount;
    const written = formatMoney(value, code ?? CURRENCY_OF[sign!] ?? (sign === '$' ? 'USD' : sign!), language);
    return sign === '$' ? written.replace('US$', '$') : written;
  });
}
