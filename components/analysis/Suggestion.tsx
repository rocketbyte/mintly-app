import type { Href } from 'expo-router';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Icon } from '@/components/icons';
import { ListRow, Text } from '@/components/primitives';
import { useAmountText } from '@/hooks/use-amount-text';
import { URGENCY } from '@/lib/insight-text';
import { useTranslation } from '@/lib/i18n';
import type { AnalysisSuggestion } from '@/types/analysis.types';

interface SuggestionProps {
  suggestion: AnalysisSuggestion;
  divided: boolean;
  /** Where all of it is; then only two lines are shown here. */
  href?: Href;
}

/** One suggestion of a daily report. Urgent ones say so in words. */
export function Suggestion({ suggestion: { urgency, title, body, category }, divided, href }: SuggestionProps) {
  const { t } = useTranslation();
  const write = useAmountText();
  return (
    <ListRow
      title={write(title)}
      detail={
        <>
          {urgency === 'urgent' && (
            <Text size="label" weight="bold" tone="neg">
              {t('analysis.urgent')}
            </Text>
          )}
          <Text size="label" tone="dim" numberOfLines={href ? 2 : undefined}>
            {write(body)}
          </Text>
        </>
      }
      start={category ? <CategoryBadge category={category} /> : <Icon name={URGENCY[urgency].icon} tone="ai" />}
      href={href}
      divided={divided}
    />
  );
}
