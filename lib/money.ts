import { DATE_LOCALES, type Language } from '@/lib/i18n/languages';

/**
 * How each currency is written. Several share a bare `$`, so all but the
 * language's usual one carry a prefix; the rest are written with their code.
 */
const SYMBOLS: Record<Language, Record<string, string>> = {
  en: { USD: '$', DOP: 'RD$', MXN: 'MX$', COP: 'COL$', CAD: 'CA$', EUR: '€', GBP: '£', BRL: 'R$' },
  es: { USD: 'US$', DOP: 'RD$', MXN: 'MX$', COP: 'COL$', CAD: 'CA$', EUR: '€', GBP: '£', BRL: 'R$' },
};

/** Those with a sign of their own. */
export const KNOWN_CURRENCIES = Object.keys(SYMBOLS.en);

export interface MoneyOptions {
  /** `+` on money coming in; money going out always has its minus. */
  sign?: boolean;
  /** Shortened, as in `RD$1.2M`. Only for charts, with the exact figure one tap away. */
  short?: boolean;
  /** Without cents, for estimates and limits. Less than one unit keeps them. */
  whole?: boolean;
}

const formatters = new Map<string, Intl.NumberFormat>();

type Style = 'exact' | 'short' | 'whole';

const STYLES: Record<Style, Intl.NumberFormatOptions> = {
  exact: { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  short: { notation: 'compact', maximumFractionDigits: 1 },
  whole: { maximumFractionDigits: 0 },
};

function formatter(language: Language, style: Style): Intl.NumberFormat {
  const key = `${language}${style}`;
  let found = formatters.get(key);
  if (!found) {
    found = new Intl.NumberFormat(DATE_LOCALES[language], STYLES[style]);
    formatters.set(key, found);
  }
  return found;
}

export const currencySymbol = (currency: string, language: Language): string =>
  SYMBOLS[language][currency] ?? `${currency}\u00A0`;

export function formatMoney(amount: number, currency: string, language: Language, options: MoneyOptions = {}): string {
  const isWhole = options.whole && (Math.abs(amount) >= 1 || amount === 0);
  const digits = formatter(language, options.short ? 'short' : isWhole ? 'whole' : 'exact').format(Math.abs(amount));
  const isZero = !/[1-9]/.test(digits);
  const sign = isZero ? '' : amount < 0 ? '−' : options.sign ? '+' : '';
  return `${sign}${currencySymbol(currency, language)}${digits}`;
}

/** A large number in little space and without its currency, as in `96.5K`. Only for charts. */
export const formatShort = (amount: number, language: Language): string => formatter(language, 'short').format(amount);

/**
 * The number in a typed amount, or null when it is not one. Accepts `1,250.50`
 * and `1.250,50`. A single mark followed by three digits separates thousands,
 * because no amount has three decimals.
 */
export function parseAmount(text: string): number | null {
  const typed = text.replace(/[\s\u00A0]/g, '');
  if (!/^\d[\d.,]*$|^[.,]\d+$/.test(typed)) return null;

  const marks = typed.replace(/\d/g, '');
  const last = marks.at(-1);
  if (!last) return Number(typed);

  const at = typed.lastIndexOf(last);
  const decimals = typed.length - at - 1;
  const isRepeated = marks.indexOf(last) !== marks.length - 1;
  const isThousands = isRepeated || (decimals === 3 && marks.length === 1 && at > 0 && typed[0] !== '0');

  const whole = isThousands ? typed : typed.slice(0, at);
  const grouping = isThousands ? last : last === '.' ? ',' : '.';
  const groups = whole.split(grouping);
  const isGrouped = groups.length === 1 || (/^\d{1,3}$/.test(groups[0]) && groups.slice(1).every((g) => /^\d{3}$/.test(g)));
  if (!isGrouped || (!isThousands && decimals > 2) || /[.,]/.test(groups.join(''))) return null;

  return Number(`${groups.join('') || '0'}.${isThousands ? '0' : typed.slice(at + 1) || '0'}`);
}

/** An amount as the user would type it, for a field that already has a value. */
export function amountToText(amount: number, language: Language): string {
  return formatter(language, 'exact').format(amount).replace(/[.,]00$/, '');
}
