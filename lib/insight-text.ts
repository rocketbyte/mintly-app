import type { IconName } from '@/components/icons';
import type { Language, TranslationKey } from '@/lib/i18n';
import { formatRange } from '@/lib/period';
import type { InsightsSummary } from '@/types';

export interface Words {
  t: (key: TranslationKey, options?: Record<string, string | number>) => string;
  language: Language;
  categoryLabel: (category: string) => string;
  money: (amount: number) => string;
}

export interface Sentence {
  text: string;
  icon: IconName;
}

/** How spending compares with the same days before; null without anything to compare. */
export function spendingChange({ comparison, period }: InsightsSummary, { t, language }: Words): Sentence | null {
  if (!comparison || comparison.expensesChangePct === null) return null;
  const change = Math.round(comparison.expensesChangePct);
  const ranges = { period: formatRange(period, language), before: formatRange(comparison, language) };
  if (change === 0) return { text: t('changes.same', ranges), icon: 'check' };
  const key = change > 0 ? 'changes.more' : 'changes.less';
  return { text: t(key, { ...ranges, percent: Math.abs(change) }), icon: change > 0 ? 'arrowUp' : 'arrowDown' };
}

/** What stands out: the total, the category that moved most and one that is unusual. */
export function periodChanges(summary: InsightsSummary, words: Words): Sentence[] {
  const { t, language, categoryLabel, money } = words;
  const { categories, comparison } = summary;
  const total = spendingChange(summary, words);
  if (!total || !comparison) return [];

  const before = formatRange(comparison, language);
  const [moved] = categories
    .filter((row) => row.changePct !== null && Math.round(row.changePct) !== 0)
    .sort((a, b) => Math.abs(b.spent - b.previous) - Math.abs(a.spent - a.previous));
  const unusual = categories.find((row) => row.isUnusual && row !== moved);

  const sentences: Sentence[] = [total];
  if (moved) {
    const change = Math.round(moved.changePct!);
    sentences.push({
      text: t(change > 0 ? 'changes.categoryMore' : 'changes.categoryLess', {
        category: categoryLabel(moved.category),
        percent: Math.abs(change),
        before,
      }),
      icon: change > 0 ? 'arrowUp' : 'arrowDown',
    });
  }
  if (unusual) {
    sentences.push({
      text: t('changes.unusual', { category: categoryLabel(unusual.category), amount: money(unusual.spent) }),
      icon: 'info',
    });
  }
  return sentences;
}

/** The other currency with more transactions than all the rest together, if there is one. */
export function mainOtherCurrency({ cashFlow, otherCurrencies }: InsightsSummary): string | null {
  const total = otherCurrencies.reduce((sum, row) => sum + row.count, cashFlow.count);
  return otherCurrencies.find((row) => row.count * 2 > total)?.currency ?? null;
}
