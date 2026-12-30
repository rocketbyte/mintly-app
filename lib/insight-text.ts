import type { IconName } from '@/components/icons';
import type { Language, TranslationKey } from '@/lib/i18n';
import { formatRange } from '@/lib/period';
import type { InsightsSummary } from '@/types';
import type { SuggestionUrgency } from '@/types/analysis.types';

export interface Words {
  t: (key: TranslationKey, options?: Record<string, string | number>) => string;
  language: Language;
  categoryLabel: (category: string) => string;
}

/** How spending compares with the same days before; null without anything to compare. */
export function spendingChange({ comparison, period }: InsightsSummary, { t, language }: Pick<Words, 't' | 'language'>): string | null {
  if (!comparison || comparison.expensesChangePct === null) return null;
  const change = Math.round(comparison.expensesChangePct);
  const ranges = { period: formatRange(period, language), before: formatRange(comparison, language) };
  if (change === 0) return t('changes.same', ranges);
  return t(change > 0 ? 'changes.more' : 'changes.less', { ...ranges, percent: Math.abs(change) });
}

/** How each urgency of a suggestion is ordered and shown. */
export const URGENCY = {
  urgent: { rank: 0, icon: 'warning' },
  warn: { rank: 1, icon: 'info' },
  info: { rank: 2, icon: 'success' },
} as const satisfies Record<SuggestionUrgency, { rank: number; icon: IconName }>;

/** The other currency with more transactions than all the rest together, if there is one. */
export function mainOtherCurrency({ cashFlow, otherCurrencies }: InsightsSummary): string | null {
  const total = otherCurrencies.reduce((sum, row) => sum + row.count, cashFlow.count);
  return otherCurrencies.find((row) => row.count * 2 > total)?.currency ?? null;
}
