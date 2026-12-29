import type { Words } from '@/lib/insight-text';
import type { InsightsSummary } from '@/types';

const MAX_SUGGESTIONS = 4;

/** Questions that the wallet's own data can answer. Without data there are none. */
export function chatSuggestions(summary: InsightsSummary | undefined, { t, categoryLabel }: Pick<Words, 't' | 'categoryLabel'>): string[] {
  if (!summary) return [];
  const { cashFlow, categories, comparison, budget, cards, recurring } = summary;
  const questions = [
    cashFlow.expenses > 0 && t('chat.ask.spent'),
    categories.length > 0 && t('chat.ask.category', { category: categoryLabel(categories[0].category) }),
    !!budget && budget.total !== null && t('chat.ask.budget'),
    cards.owed > 0 && t('chat.ask.cards'),
    !!comparison && comparison.expenses > 0 && t('chat.ask.compare'),
    recurring.items.length > 0 && t('chat.ask.recurring'),
  ];
  return questions.filter((question): question is string => question !== false).slice(0, MAX_SUGGESTIONS);
}
