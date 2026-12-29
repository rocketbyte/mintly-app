import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Button, Card, ListRow, ProgressBar, RowLine, Text } from '@/components/primitives';
import { Slider } from '@/components/primitives/Slider';
import { CATEGORIES, categoryColor, EXPENSE_CATEGORY_KEYS, type CategoryKey } from '@/constants/categories';
import { CARD_PADDING, space } from '@/constants/theme';
import { useInsights } from '@/hooks/use-insights';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { suggestedLimits, suggestionPeriod, unshared, type BudgetForm, type TypedAmount } from '@/lib/budget-form';
import { leftOf } from '@/lib/dashboard-figures';
import { useTheme } from '@/lib/theme';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import type { Budget } from '@/types';
import { EditableAmount } from './EditableAmount';

interface LimitsCardProps {
  form: BudgetForm;
  onChange: (limits: BudgetForm['limits']) => void;
  spentOf: (category: CategoryKey) => number;
  isLocked: boolean;
}

/** The limit of each category, changed where it stands. */
export function LimitsCard({ form, onChange, spentOf, isLocked }: LimitsCardProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const money = useMoney();
  const categoryLabel = useCategoryLabel();
  const past = useInsights(suggestionPeriod(useToday())).data;
  const { months, limits: usual } = past ? suggestedLimits(past) : { months: 0, limits: {} as Partial<Record<CategoryKey, number>> };
  const [isAdding, setAdding] = useState(false);
  // Those whose limit is being chosen: without an amount they keep their place.
  const [added, setAdded] = useState<CategoryKey[]>([]);
  // Raised when an amount changes other than by typing, so that its field closes.
  const [versions, setVersions] = useState<Partial<Record<CategoryKey, number>>>({});

  const free = Math.max(0, unshared(form));
  const limited = (Object.keys(CATEGORIES) as CategoryKey[]).filter(
    (key) => added.includes(key) || (key in form.limits && form.limits[key] !== null),
  );
  const others = EXPENSE_CATEGORY_KEYS.filter((key) => !limited.includes(key));

  const set = (limits: BudgetForm['limits']) => {
    onChange(limits);
    setVersions((now) => ({ ...now, ...Object.fromEntries(Object.keys(limits).map((key) => [key, (now[key as CategoryKey] ?? 0) + 1])) }));
  };
  const add = (key: CategoryKey) => setAdded((now) => (now.includes(key) ? now : [...now, key]));

  return (
    <Card title={t('plan.categoryLimits')} flush>
      <View style={styles.help}>
        <Text size="label" tone="dim">
          {t(isLocked ? 'plan.locked' : 'plan.limitsHelp')}
        </Text>
        {months > 0 && !isLocked && (
          <Button kind="quiet" label={t('plan.useSuggestions')} onPress={() => set(usual)} />
        )}
      </View>
      {limited.map((key, index) => {
        const limit = form.limits[key];
        const amount = limit ?? 0;
        const name = categoryLabel(key);
        const spent = spentOf(key);
        const over = amount > 0 ? -leftOf(amount, spent) : 0;
        const suggestion = usual[key];
        return (
          <View key={key} style={styles.limit}>
            {index > 0 && <RowLine hasStart={false} />}
            <View style={styles.head}>
              <CategoryBadge category={key} />
              <View style={styles.name}>
                <Text weight="medium">{name}</Text>
                <Text size="label" tone="dim" figures>
                  {t('plan.spentOnly', { spent: money(spent, { whole: true }) })}
                </Text>
              </View>
              <EditableAmount
                key={versions[key] ?? 0}
                label={t('plan.limitOf', { category: name })}
                value={limit}
                onChange={(value: TypedAmount) => {
                  add(key);
                  onChange({ [key]: value });
                }}
                placeholder={t('plan.noLimit')}
                disabled={isLocked}
              />
            </View>
            <Slider
              label={t('plan.limitOf', { category: name })}
              value={amount}
              end={Math.round((amount + free) * 100) / 100}
              mark={spent}
              color={categoryColor(key, theme)}
              format={(value) => (value > 0 ? money(value) : t('plan.noLimit'))}
              onChange={(value) => set({ [key]: value })}
              disabled={isLocked}
            />
            <View style={styles.notes}>
              {over > 0 && (
                <Text size="label" weight="semibold">
                  {t('plan.overLimit', { amount: money(over) })}
                </Text>
              )}
              {suggestion !== undefined && suggestion !== limit && !isLocked && (
                <Button kind="quiet" label={t('plan.usual', { amount: money(suggestion, { whole: true }) })} onPress={() => set({ [key]: suggestion })} />
              )}
            </View>
          </View>
        );
      })}
      {!isLocked && others.length > 0 && (
        <View style={styles.others}>
          <Button kind="quiet" icon={isAdding ? 'up' : 'plus'} label={t('plan.addLimit')} onPress={() => setAdding(!isAdding)} style={styles.addButton} />
          {isAdding &&
            others.map((key, index) => {
              const suggestion = usual[key];
              return (
                <ListRow
                  key={key}
                  title={categoryLabel(key)}
                  detail={suggestion === undefined ? undefined : t('plan.usual', { amount: money(suggestion, { whole: true }) })}
                  start={<CategoryBadge category={key} />}
                  divided={index > 0}
                  onPress={() => add(key)}
                />
              );
            })}
        </View>
      )}
    </Card>
  );
}

/** The same for someone who can only look. Without the limit there is only how much of it is used. */
export function LimitsView({ budget }: { budget: Budget }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const money = useMoney();
  const categoryLabel = useCategoryLabel();
  // Without limits a category says nothing here; Analysis shows what was spent.
  // Where the limit is hidden, nothing used of something spent means that there is none.
  const limited = budget.categories.filter((row) => row.budget || (row.progressPercent !== undefined && (row.progressPercent > 0 || row.spent === 0)));
  if (limited.length === 0) return null;
  return (
    <Card title={t('plan.categoryLimits')} flush>
      {limited.map(({ category, spent, budget: limit, progressPercent = 0 }) => {
        const percent = limit ? (spent / limit) * 100 : progressPercent;
        const name = categoryLabel(category);
        return (
          <View key={category} style={[styles.limit, styles.view]}>
            <View style={styles.head}>
              <CategoryBadge category={category} />
              <View style={styles.name}>
                <Text weight="medium">{name}</Text>
                <Text size="label" tone="dim" figures>
                  {limit ? t('plan.spentOf', { spent: money(spent), limit: money(limit) }) : t('plan.percentUsed', { percent: Math.round(percent) })}
                </Text>
              </View>
            </View>
            <ProgressBar percent={percent} label={t('plan.limitUsedOf', { category: name })} color={categoryColor(category, theme)} />
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  help: { paddingHorizontal: CARD_PADDING },
  limit: { paddingHorizontal: CARD_PADDING, paddingVertical: space.md },
  view: { gap: space.md },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.md, rowGap: space.xs },
  name: { flexGrow: 1, flexShrink: 1, flexBasis: 110, minWidth: 0 },
  // Close to its slider, whose space to touch is higher than what is drawn.
  notes: { marginVertical: -space.sm, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: space.md },
  others: { paddingTop: space.sm, paddingBottom: space.md },
  addButton: { marginHorizontal: CARD_PADDING - space.sm },
});
