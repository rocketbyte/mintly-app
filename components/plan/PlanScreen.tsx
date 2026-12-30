import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BudgetBar, BudgetUsed } from '@/components/BudgetBar';
import {
  Button,
  Card,
  Columns,
  EmptyState,
  ErrorState,
  Figure,
  IconButton,
  Loading,
  Notice,
  Screen,
  Skeleton,
  SkeletonRows,
  Text,
} from '@/components/primitives';
import { SwitchRow } from '@/components/primitives/Choice';
import { SpendingHeader } from '@/components/navigation/SpendingHeader';
import type { CategoryKey } from '@/constants/categories';
import { CARD_PADDING, space } from '@/constants/theme';
import { useUpdateAlertPreference, useWantsBudgetAlerts } from '@/hooks/use-alert-preferences';
import { useInsights, usePeriod } from '@/hooks/use-insights';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { useWalletContext } from '@/hooks/use-wallets';
import { useCurrentBudget, useSaveBudget } from '@/hooks/useBudget';
import { errorMessage } from '@/lib/api-error';
import { budgetDraft, budgetForm, budgetProblem, isSameBudget, type BudgetForm } from '@/lib/budget-form';
import { leftOf } from '@/lib/dashboard-figures';
import { useTranslation } from '@/lib/i18n';
import { daysInMonth, formatMonth } from '@/lib/period';
import { spendingSlices } from '@/lib/spending-slices';
import { useTheme } from '@/lib/theme';
import type { Budget } from '@/types';
import { EditableAmount } from './EditableAmount';
import { LimitsCard, LimitsView } from './LimitsCard';
import { MembersCard } from './MembersCard';
import { SharedOut, usePlanChanges } from './PlanChanges';

const HEADER = <SpendingHeader tab="/budget" />;

/** The month's budget: what it is, how it goes, and who else sees it. */
export function PlanScreen() {
  const { t } = useTranslation();
  const query = useCurrentBudget();
  const { activeWallet, isReadOnly } = useWalletContext();
  const budget = query.data;

  if (budget === undefined) {
    return (
      <Screen wide adds header={HEADER}>
        {query.isError ? (
          <ErrorState title={t('plan.loadError')} error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <PlanSkeleton />
        )}
      </Screen>
    );
  }
  if (isReadOnly) {
    return (
      <Screen wide header={HEADER} readOnly>
        {budget && (budget.totalBudget || budget.budgetHidden) ? (
          <BudgetView budget={budget} />
        ) : (
          <Card>
            <EmptyState title={t('plan.emptyTitle')}>{t('plan.emptyMember')}</EmptyState>
          </Card>
        )}
      </Screen>
    );
  }
  // Another wallet is another plan: nothing half changed carries over.
  return <PlanEditor key={activeWallet?.id} budget={budget} />;
}

/** What was spent of each category this month, with a limit or without. */
function useSpending(budget: Budget | null) {
  const summary = useInsights(usePeriod('thisMonth')).data;
  const rows = summary?.categories ?? budget?.categories ?? [];
  const total = budget?.totalSpent ?? summary?.cashFlow.expenses ?? 0;
  const of = (category: CategoryKey) =>
    (budget?.categories.find((row) => row.category === category) ?? rows.find((row) => row.category === category))?.spent ?? 0;
  return { total, slices: spendingSlices(rows, total), of };
}

/** The owner changes everything where it stands, and saves it all at once. */
function PlanEditor({ budget }: { budget: Budget | null }) {
  const { t } = useTranslation();
  const today = useToday();
  const money = useMoney();
  const { language } = useWalletSettings();
  const { changed, round, save, setChanged } = usePlanChanges();
  const lock = useSaveBudget();
  const [isStarting, setStarting] = useState(false);
  const saved = budgetForm(budget);
  const form = changed ?? saved;
  const isLocked = budget?.locked ?? false;
  const spending = useSpending(budget);

  const change = (next: BudgetForm) => {
    if (save.isPending) return;
    save.reset();
    setChanged(isSameBudget(next, saved) ? null : next);
  };

  if (!budget?.totalBudget && !changed && !isStarting) {
    return (
      <Screen wide adds header={HEADER}>
        <Columns
          wide={
            <Card>
              <EmptyState title={t('plan.emptyTitle')} actions={<Button icon="plus" label={t('plan.set')} onPress={() => setStarting(true)} />}>
                {t('plan.emptyBody')}
              </EmptyState>
            </Card>
          }
          narrow={<Others />}
        />
      </Screen>
    );
  }

  const month = formatMonth(today, language);
  const days = daysInMonth(today);
  const perDay = (total: BudgetForm['total']) =>
    total ? t('plan.perDay', { amount: money(total / days, { whole: true }), days, month }) : t('plan.totalHelp');
  return (
    <Screen wide adds header={HEADER} footer={changed && <SaveBar form={changed} />}>
      <Columns
        wide={
          <>
            <Card kind="main">
              <View>
                <View style={styles.head}>
                  <Text size="label" weight="semibold" tone="dim" heading={2} style={styles.month}>
                    {t('plan.budgetOf', { month })}
                  </Text>
                  {!!budget?.totalBudget && (
                    <IconButton
                      icon={isLocked ? 'lock' : 'unlock'}
                      tone={isLocked ? 'ink' : 'dim'}
                      label={t(isLocked ? 'plan.unlock' : 'plan.lock')}
                      // The lock is saved at once, so it waits for the other changes.
                      disabled={changed !== null || lock.isPending}
                      onPress={() => lock.mutate(budgetDraft(saved, today, !isLocked))}
                    />
                  )}
                </View>
                <EditableAmount
                  key={round}
                  isMain
                  label={t('plan.total')}
                  value={form.total}
                  onChange={(total) => change({ ...form, total })}
                  placeholder=""
                  help={perDay(form.total)}
                  disabled={isLocked}
                />
              </View>
              {!!form.total && <Progress total={form.total} spent={spending.total} slices={spending.slices} />}
              {budget?.isCarriedForward && (
                <Text size="label" tone="dim">
                  {t('plan.carriedOver', { month })}
                </Text>
              )}
              {isLocked && (
                <Text size="label" tone="dim">
                  {t('plan.locked')}
                </Text>
              )}
              {lock.isError && (
                <Notice kind="bad" live title={t('plan.lockError')}>
                  {errorMessage(lock.error, t)}
                </Notice>
              )}
            </Card>
            {!!form.total && (
              <LimitsCard
                key={`limits${round}`}
                form={form}
                onChange={(limits) => change({ ...form, limits: { ...form.limits, ...limits } })}
                spentOf={spending.of}
                isLocked={isLocked}
              />
            )}
          </>
        }
        narrow={<Others />}
      />
    </Screen>
  );
}

/** What goes with the budget: when to say so, and who else sees it. */
function Others() {
  return (
    <>
      <AlertsCard />
      <MembersCard />
    </>
  );
}

/** How much of the budget is used, on what, and what is left. */
function Progress({ total, spent, slices }: { total: number; spent: number; slices: ReturnType<typeof spendingSlices> }) {
  const { t } = useTranslation();
  const money = useMoney();
  const left = leftOf(total, spent);
  return (
    <View style={styles.progress}>
      <BudgetBar percent={(spent / total) * 100} slices={slices} />
      <View style={styles.words}>
        <Text size="label" tone="dim" figures>
          {t('plan.spentOnly', { spent: money(spent) })}
        </Text>
        <Text size="label" weight="bold" tone={left < 0 ? 'neg' : 'ink'} figures>
          {left < 0 ? t('dashboard.overBy', { amount: money(-left) }) : t('plan.left', { amount: money(left) })}
        </Text>
      </View>
    </View>
  );
}

/** Appears with the first change: one save for everything, or back to how it was. */
function SaveBar({ form }: { form: BudgetForm }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { save, submit, discard } = usePlanChanges();
  return (
    <View style={[styles.bar, { backgroundColor: theme.card, borderColor: theme.hair, boxShadow: theme.shadow }]}>
      <View style={styles.barText}>
        <SharedOut form={form} />
      </View>
      <Button kind="quiet" label={t('plan.undo')} disabled={save.isPending} onPress={discard} />
      <Button label={t(save.isError ? 'common.retry' : 'common.save')} busy={save.isPending} disabled={budgetProblem(form) !== null} onPress={submit} />
    </View>
  );
}

/** The budget for someone who can only look. */
function BudgetView({ budget }: { budget: Budget }) {
  const { t } = useTranslation();
  const money = useMoney();
  const today = useToday();
  const { language } = useWalletSettings();
  const { total, slices } = useSpending(budget);
  const limit = budget.totalBudget;
  const percent = budget.progressPercent ?? 0;
  return (
    <>
      <Card kind="main">
        <View>
          <Text size="label" weight="semibold" tone="dim" heading={2}>
            {t('plan.budgetOf', { month: formatMonth(today, language) })}
          </Text>
          {limit ? (
            <Figure>{money(limit)}</Figure>
          ) : (
            <Text>{t('plan.hidden')}</Text>
          )}
        </View>
        {limit ? (
          <Progress total={limit} spent={total} slices={slices} />
        ) : (
          <View style={styles.progress}>
            <BudgetBar percent={percent} slices={slices} />
            <BudgetUsed percent={percent} />
          </View>
        )}
        <Text size="label" tone="dim">
          {t('plan.memberReadOnly')}
        </Text>
      </Card>
      <LimitsView budget={budget} />
    </>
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
      <Card kind="main">
        <View>
          <Skeleton width="40%" text="label" />
          <Skeleton width="70%" text="hero" />
        </View>
        <Skeleton height={10} />
        <Skeleton width="80%" text="label" />
      </Card>
      <Card flush>
        {[0, 1, 2, 3].map((row) => (
          <View key={row} style={styles.limit}>
            <SkeletonRows count={1} />
            <Skeleton height={8} />
          </View>
        ))}
      </Card>
    </Loading>
  );
}

const styles = StyleSheet.create({
  // The lock is taller than the words beside it, and its icon ends where the text does.
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginVertical: -space.sm, marginRight: -space.md },
  month: { flex: 1 },
  progress: { gap: space.sm },
  limit: { paddingHorizontal: CARD_PADDING, paddingVertical: space.md, gap: space.md },
  words: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md },
  bar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderTopWidth: 1,
  },
  barText: { flexGrow: 1, flexShrink: 1, flexBasis: 140 },
});
