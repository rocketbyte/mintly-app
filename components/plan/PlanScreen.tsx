import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { BudgetBar, BudgetUsed } from '@/components/BudgetBar';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Figure,
  IconButton,
  Loading,
  Notice,
  Screen,
  Sheet,
  Skeleton,
  SwitchRow,
  Text,
} from '@/components/primitives';
import type { CategoryKey } from '@/constants/categories';
import { space } from '@/constants/theme';
import { useUpdateAlertPreference, useWantsBudgetAlerts } from '@/hooks/use-alert-preferences';
import { useInsights, usePeriod } from '@/hooks/use-insights';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { useWalletContext } from '@/hooks/use-wallets';
import { useCurrentBudget, useSaveBudget } from '@/hooks/useBudget';
import { errorMessage } from '@/lib/api-error';
import { budgetDraft, budgetForm, budgetProblem, isSameBudget, unshared, type BudgetForm } from '@/lib/budget-form';
import { leftOf } from '@/lib/dashboard-figures';
import { useTranslation } from '@/lib/i18n';
import { daysInMonth, formatMonth } from '@/lib/period';
import { spendingSlices } from '@/lib/spending-slices';
import { useTheme } from '@/lib/theme';
import { setUnsaved } from '@/lib/unsaved';
import type { Budget } from '@/types';
import { EditableAmount } from './EditableAmount';
import { LimitsCard, LimitsView } from './LimitsCard';
import { MembersCard } from './MembersCard';

/** The month's budget: what it is, how it goes, and who else sees it. */
export function PlanScreen() {
  const { t } = useTranslation();
  const query = useCurrentBudget();
  const { activeWallet, isReadOnly } = useWalletContext();
  const budget = query.data;

  if (budget === undefined) {
    return (
      <Screen title={t('plan.title')}>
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
      <Screen title={t('plan.title')} readOnly>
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
  const save = useSaveBudget();
  const lock = useSaveBudget();
  // What was changed and not saved. A failed save leaves it here.
  const [changed, setChanged] = useState<BudgetForm | null>(null);
  // Raised when the changes go, so that open fields go with them.
  const [round, setRound] = useState(0);
  const [isStarting, setStarting] = useState(false);
  const saved = budgetForm(budget);
  const form = changed ?? saved;
  const isLocked = budget?.locked ?? false;
  const spending = useSpending(budget);
  const problem = budgetProblem(form);

  useEffect(() => {
    setUnsaved(changed !== null);
    return () => setUnsaved(false);
  }, [changed]);

  const change = (next: BudgetForm) => {
    if (save.isPending) return;
    save.reset();
    setChanged(isSameBudget(next, saved) ? null : next);
  };
  const discard = () => {
    save.reset();
    setChanged(null);
    setRound(round + 1);
  };
  const submit = () => {
    if (!changed || problem || save.isPending) return;
    save.mutate(budgetDraft(changed, today, isLocked), { onSuccess: discard });
  };

  if (!budget?.totalBudget && !changed && !isStarting) {
    return (
      <Screen title={t('plan.title')}>
        <Card>
          <EmptyState title={t('plan.emptyTitle')} actions={<Button icon="plus" label={t('plan.set')} onPress={() => setStarting(true)} />}>
            {t('plan.emptyBody')}
          </EmptyState>
        </Card>
        <AlertsCard />
        <MembersCard />
      </Screen>
    );
  }

  const month = formatMonth(today, language);
  const days = daysInMonth(today);
  const perDay = (total: BudgetForm['total']) =>
    total ? t('plan.perDay', { amount: money(total / days, { whole: true }), days, month }) : t('plan.totalHelp');
  const actions = { problem, form, save, onSave: submit, onDiscard: discard };
  return (
    <Screen title={t('plan.title')} footer={changed && <SaveBar {...actions} />}>
      <Card>
        <View>
          <View style={styles.head}>
            <Text size="label" weight="medium" tone="dim" heading={2} style={styles.month}>
              {t('plan.budgetOf', { month })}
            </Text>
            {!!budget?.totalBudget && (
              <IconButton
                icon={isLocked ? 'lock' : 'unlock'}
                tone={isLocked ? 'accent' : 'dim'}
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
      <AlertsCard />
      <MembersCard />
      <LeaveQuestion isUnsaved={changed !== null} {...actions} />
    </Screen>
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
        <Text size="label" weight="semibold" tone={left < 0 ? 'neg' : 'ink'} figures>
          {left < 0 ? t('dashboard.overBy', { amount: money(-left) }) : t('plan.left', { amount: money(left) })}
        </Text>
      </View>
    </View>
  );
}

interface ChangeProps {
  form: BudgetForm;
  problem: ReturnType<typeof budgetProblem>;
  save: ReturnType<typeof useSaveBudget>;
  onSave: () => void;
  onDiscard: () => void;
}

/** What stands in the way of saving, or how much there is still to share out. */
function SharedOut({ form, problem, save }: Pick<ChangeProps, 'form' | 'problem' | 'save'>) {
  const { t } = useTranslation();
  const money = useMoney();
  const free = unshared(form);
  if (save.isError) {
    return (
      <View role="alert">
        <Text size="label" weight="semibold">
          {t('plan.saveError')}
        </Text>
        <Text size="label" tone="dim">
          {errorMessage(save.error, t)}
        </Text>
      </View>
    );
  }
  const text =
    problem === 'allocated'
      ? t('plan.problems.allocated', { amount: money(-free) })
      : problem
        ? t(`plan.problems.${problem}`)
        : free > 0
          ? t('plan.free', { amount: money(free) })
          : t('plan.nothingFree');
  return (
    <Text size="label" weight="semibold" tone={problem ? 'neg' : 'ink'} role="status">
      {text}
    </Text>
  );
}

/** Appears with the first change: one save for everything, or back to how it was. */
function SaveBar({ onSave, onDiscard, ...change }: ChangeProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { problem, save } = change;
  return (
    <View style={[styles.bar, { backgroundColor: theme.card, borderColor: theme.hair }]}>
      <View style={styles.barText}>
        <SharedOut {...change} />
      </View>
      <Button kind="quiet" label={t('plan.undo')} disabled={save.isPending} onPress={onDiscard} />
      <Button label={t(save.isError ? 'common.retry' : 'common.save')} busy={save.isPending} disabled={problem !== null} onPress={onSave} />
    </View>
  );
}

/** The next page starts to open before this one asks, or its place in the browser's history would be taken. */
const ASK_AFTER = 150;

/** Another page was opened with changes not saved: what should happen to them. */
function LeaveQuestion({ isUnsaved, onSave, onDiscard, ...change }: ChangeProps & { isUnsaved: boolean }) {
  const { t } = useTranslation();
  const isAway = usePathname() !== '/budget' && isUnsaved;
  const [isAsking, setAsking] = useState(false);
  if (!isAway && isAsking) setAsking(false);

  useEffect(() => {
    if (!isAway) return;
    const timer = setTimeout(() => setAsking(true), ASK_AFTER);
    return () => clearTimeout(timer);
  }, [isAway]);

  return (
    <Sheet
      visible={isAsking}
      onClose={() => setAsking(false)}
      title={t('plan.leaveTitle')}
      footer={
        <>
          {change.problem ? (
            <Button label={t('plan.goBack')} onPress={() => router.navigate('/budget')} />
          ) : (
            <Button label={t(change.save.isError ? 'common.retry' : 'common.save')} busy={change.save.isPending} onPress={onSave} />
          )}
          <Button kind="secondary" label={t('plan.discard')} disabled={change.save.isPending} onPress={onDiscard} />
        </>
      }
    >
      <Text>{t('plan.leaveBody')}</Text>
      {(change.problem || change.save.isError) && <SharedOut {...change} />}
    </Sheet>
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
      <Card>
        <View>
          <Text size="label" weight="medium" tone="dim" heading={2}>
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
      <Card>
        <Skeleton width="40%" />
        <Skeleton width="65%" height={36} />
        <Skeleton height={10} />
      </Card>
      <Card>
        <Skeleton height={72} />
        <Skeleton height={72} />
        <Skeleton height={72} />
      </Card>
    </Loading>
  );
}

const styles = StyleSheet.create({
  // The lock is taller than the words beside it, and its icon ends where the text does.
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginVertical: -space.sm, marginRight: -space.md },
  month: { flex: 1 },
  progress: { gap: space.sm },
  words: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md },
  bar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  barText: { flexGrow: 1, flexShrink: 1, flexBasis: 140 },
});
