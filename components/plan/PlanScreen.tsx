import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Icon } from '@/components/icons';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Figure,
  ListRow,
  Loading,
  Notice,
  ProgressBar,
  Screen,
  Skeleton,
  SwitchRow,
  Text,
} from '@/components/primitives';
import { space } from '@/constants/theme';
import { useUpdateAlertPreference, useWantsBudgetAlerts } from '@/hooks/use-alert-preferences';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { useWalletContext } from '@/hooks/use-wallets';
import { useCurrentBudget, useSaveBudget } from '@/hooks/useBudget';
import { errorMessage } from '@/lib/api-error';
import { budgetDraft, budgetForm } from '@/lib/budget-form';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { formatMonth } from '@/lib/period';
import type { Budget } from '@/types';
import { BudgetSheet } from './BudgetSheet';
import { MembersCard } from './MembersCard';

/** The month's budget: what it is, how it goes, and who else sees it. */
export function PlanScreen() {
  const { t } = useTranslation();
  const query = useCurrentBudget();
  const { isReadOnly } = useWalletContext();
  const [isEditing, setEditing] = useState(false);
  const budget = query.data;

  return (
    <Screen title={t('plan.title')}>
      {budget === undefined ? (
        query.isError ? (
          <ErrorState title={t('plan.loadError')} error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <PlanSkeleton />
        )
      ) : (
        <>
          {budget && (budget.totalBudget || budget.budgetHidden) ? (
            <BudgetView budget={budget} onEdit={() => setEditing(true)} />
          ) : (
            <Card>
              <EmptyState
                icon="plan"
                title={t('plan.emptyTitle')}
                actions={!isReadOnly && <Button icon="plus" label={t('plan.set')} onPress={() => setEditing(true)} />}
              >
                {t(isReadOnly ? 'plan.emptyMember' : 'plan.emptyBody')}
              </EmptyState>
            </Card>
          )}
          <Card flush>
            <ListRow title={t('cards.planLink')} detail={t('cards.planLinkSub')} start={<Icon name="card" tone="dim" />} href="/cards" />
          </Card>
          {!isReadOnly && (
            <>
              <AlertsCard />
              <MembersCard />
              <BudgetSheet visible={isEditing} onClose={() => setEditing(false)} budget={budget} />
            </>
          )}
        </>
      )}
    </Screen>
  );
}

function BudgetView({ budget, onEdit }: { budget: Budget; onEdit: () => void }) {
  const { t } = useTranslation();
  const money = useMoney();
  const today = useToday();
  const { language } = useWalletSettings();
  const { isReadOnly } = useWalletContext();
  const categoryLabel = useCategoryLabel();
  const save = useSaveBudget();

  const percent = budget.totalBudget ? (budget.totalSpent / budget.totalBudget) * 100 : (budget.progressPercent ?? 0);
  // Without limits a category says nothing here; Analysis shows what was spent.
  const limited = budget.categories.filter((row) => row.budget || row.progressPercent !== undefined);

  return (
    <>
      {budget.isCarriedForward && !isReadOnly && <Notice kind="info">{t('plan.carriedOver', { month: formatMonth(today, language) })}</Notice>}
      {save.isError && (
        <Notice kind="bad" live title={t('plan.saveError')}>
          {errorMessage(save.error, t)}
        </Notice>
      )}
      <Card>
        <View>
          <Text size="label" weight="medium" tone="dim" heading={2}>
            {t('plan.budgetOf', { month: formatMonth(today, language) })}
          </Text>
          {budget.totalBudget ? <Figure>{money(budget.totalBudget)}</Figure> : <Text>{t('plan.hidden')}</Text>}
        </View>
        <LimitBar percent={percent} label={t('dashboard.budgetUsedLabel')} />
        <Text size="label" tone="dim">
          {budget.totalBudget
            ? t('plan.spentOf', { spent: money(budget.totalSpent), limit: money(budget.totalBudget) })
            : t('plan.spentOnly', { spent: money(budget.totalSpent) })}
        </Text>
        {isReadOnly ? (
          <Text size="label" tone="dim">
            {t('plan.memberReadOnly')}
          </Text>
        ) : (
          <>
            <Button icon="edit" label={t('plan.edit')} onPress={onEdit} disabled={budget.locked} />
            <SwitchRow
              title={t('plan.lock')}
              detail={t('plan.lockHelp')}
              value={budget.locked}
              onChange={(locked) => save.mutate(budgetDraft(budgetForm(budget), today, locked))}
            />
          </>
        )}
      </Card>

      {limited.length > 0 && (
        <Card title={t('plan.categoryLimits')}>
          {limited.map((row) => (
            <View key={row.category} style={styles.category}>
              <CategoryBadge category={row.category} size={36} />
              <View style={styles.categoryText}>
                <Text weight="medium">{categoryLabel(row.category)}</Text>
                <LimitBar
                  percent={row.budget ? (row.spent / row.budget) * 100 : (row.progressPercent ?? 0)}
                  label={t('plan.limitUsedOf', { category: categoryLabel(row.category) })}
                />
                <Text size="label" tone="dim" figures>
                  {row.budget
                    ? t('plan.spentOf', { spent: money(row.spent), limit: money(row.budget) })
                    : t('plan.spentOnly', { spent: money(row.spent) })}
                </Text>
              </View>
            </View>
          ))}
        </Card>
      )}
    </>
  );
}

/** How much of a limit is used, in a bar and in words. */
function LimitBar({ percent, label }: { percent: number; label: string }) {
  const { t } = useTranslation();
  const kind = percent >= 100 ? 'bad' : percent >= 80 ? 'warning' : 'good';
  const text = t(percent > 100 ? 'plan.percentOver' : 'plan.percentUsed', { percent: Math.round(percent) });
  return (
    <View style={styles.bar}>
      <ProgressBar percent={percent} label={label} kind={kind} />
      <Text size="label" weight="medium" tone={kind === 'bad' ? 'neg' : kind === 'warning' ? 'warn' : 'dim'}>
        {text}
      </Text>
    </View>
  );
}

function AlertsCard() {
  const { t } = useTranslation();
  const isOn = useWantsBudgetAlerts();
  const update = useUpdateAlertPreference();
  return (
    <Card title={t('nav.alerts')}>
      <SwitchRow
        title={t('plan.alertOverBudget')}
        detail={t('plan.alertOverBudgetSub')}
        value={isOn}
        onChange={(overBudget) => update.mutate({ overBudget })}
      />
      {update.isError && (
        <Text size="label" tone="neg" role="alert">
          {errorMessage(update.error, t)}
        </Text>
      )}
    </Card>
  );
}

function PlanSkeleton() {
  return (
    <Loading>
      <Card>
        <Skeleton width="40%" />
        <Skeleton width="65%" height={36} />
        <Skeleton height={8} />
        <Skeleton height={48} />
      </Card>
      <Card>
        <Skeleton height={56} />
        <Skeleton height={56} />
        <Skeleton height={56} />
      </Card>
    </Loading>
  );
}

const styles = StyleSheet.create({
  category: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  categoryText: { flex: 1, minWidth: 0, gap: space.xs },
  bar: { gap: space.xs },
});
