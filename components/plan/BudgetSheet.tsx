import { useState } from 'react';
import { View } from 'react-native';
import { AmountField, Button, Notice, Sheet, Text } from '@/components/primitives';
import { EXPENSE_CATEGORY_KEYS, type CategoryKey } from '@/constants/categories';
import { space } from '@/constants/theme';
import { useInsights } from '@/hooks/use-insights';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { useOpening } from '@/hooks/use-opening';
import { useToday } from '@/hooks/use-today';
import { useSaveBudget } from '@/hooks/useBudget';
import { errorMessage } from '@/lib/api-error';
import {
  allocated,
  budgetDraft,
  budgetForm,
  budgetProblem,
  suggestedLimits,
  suggestionPeriod,
  type BudgetForm,
} from '@/lib/budget-form';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { daysInMonth, formatMonth } from '@/lib/period';
import type { Budget } from '@/types';

interface BudgetSheetProps {
  visible: boolean;
  onClose: () => void;
  budget: Budget | null;
}

/** The whole budget in one form with one save. */
export function BudgetSheet(props: BudgetSheetProps) {
  const opening = useOpening(props.visible);
  if (opening === 0) return null;
  return <BudgetFields key={opening} {...props} />;
}

function BudgetFields({ visible, onClose, budget }: BudgetSheetProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const today = useToday();
  const save = useSaveBudget();
  const { language } = useWalletSettings();
  const categoryLabel = useCategoryLabel();
  const past = useInsights(suggestionPeriod(today)).data;
  const { months, limits: suggested } = past ? suggestedLimits(past) : { months: 0, limits: {} };

  const [form, setForm] = useState<BudgetForm>(() => budgetForm(budget));
  // Raised for the fields that a suggestion fills, so that they start again with it.
  const [versions, setVersions] = useState<Partial<Record<CategoryKey, number>>>({});
  const [isTried, setTried] = useState(false);
  const problem = budgetProblem(form);
  const shown = isTried || problem === 'allocated' ? problem : null;

  const setLimits = (limits: BudgetForm['limits']) => setForm((current) => ({ ...current, limits: { ...current.limits, ...limits } }));
  const suggest = (limits: Partial<Record<CategoryKey, number>>) => {
    setLimits(limits);
    setVersions((current) => ({
      ...current,
      ...Object.fromEntries(Object.keys(limits).map((key) => [key, (current[key as CategoryKey] ?? 0) + 1])),
    }));
  };

  const submit = () => {
    setTried(true);
    if (!problem) save.mutate(budgetDraft(form, today, budget?.locked ?? false), { onSuccess: onClose });
  };

  const days = daysInMonth(today);
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={t(budget?.totalBudget ? 'plan.edit' : 'plan.set')}
      footer={<Button label={t('common.save')} busy={save.isPending} onPress={submit} style={{ flex: 1 }} />}
    >
      {save.isError && (
        <Notice kind="bad" live title={t('plan.saveError')}>
          {errorMessage(save.error, t)}
        </Notice>
      )}
      <AmountField
        label={t('plan.total')}
        initial={form.total}
        onChange={(total) => setForm((current) => ({ ...current, total }))}
        help={form.total ? t('plan.perDay', { amount: money(form.total / days), days, month: formatMonth(today, language) }) : t('plan.totalHelp')}
        error={
          shown === 'total'
            ? t('plan.problems.total')
            : shown === 'allocated'
              ? t('plan.problems.allocated', { amount: money(allocated(form)) })
              : null
        }
      />

      <View style={{ gap: space.xs }}>
        <Text weight="semibold" heading={3}>
          {t('plan.categoryLimits')}
        </Text>
        <Text size="label" tone="dim">
          {t('plan.limitsHelp')}
        </Text>
        {months > 0 && (
          <Button kind="secondary" icon="assistant" label={t('plan.useSuggestions')} onPress={() => suggest(suggested)} />
        )}
      </View>

      {EXPENSE_CATEGORY_KEYS.map((category) => {
        const suggestion = suggested[category];
        const isUsed = suggestion !== undefined && form.limits[category] === suggestion;
        return (
          <View key={category}>
            <AmountField
              key={versions[category] ?? 0}
              label={categoryLabel(category)}
              initial={form.limits[category] ?? null}
              onChange={(limit) => setLimits({ [category]: limit })}
              placeholder={t('plan.noLimit')}
            />
            {suggestion !== undefined && !isUsed && (
              <Button
                kind="quiet"
                label={t(months === 1 ? 'plan.suggestionOne' : 'plan.suggestion', { amount: money(suggestion), count: months })}
                onPress={() => suggest({ [category]: suggestion })}
                style={{ alignSelf: 'flex-start' }}
              />
            )}
          </View>
        );
      })}
    </Sheet>
  );
}
