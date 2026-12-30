import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { notifyManager, useQueryClient } from '@tanstack/react-query';
import { Button, Sheet, Text } from '@/components/primitives';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { useSaveBudget } from '@/hooks/useBudget';
import { errorMessage } from '@/lib/api-error';
import { budgetDraft, budgetProblem, unshared, type BudgetForm } from '@/lib/budget-form';
import { useTranslation } from '@/lib/i18n';
import { budgetKeys } from '@/lib/query-keys';
import { setUnsaved } from '@/lib/unsaved';
import { useAppStore } from '@/store';
import type { Budget } from '@/types';

interface PlanChanges {
  /** What was changed and not saved; null when nothing was. A failed save leaves it here. */
  changed: BudgetForm | null;
  setChanged: (form: BudgetForm | null) => void;
  /** Raised when the changes go, so that open fields go with them. */
  round: number;
  save: ReturnType<typeof useSaveBudget>;
  submit: () => void;
  discard: () => void;
}

const PlanChangesContext = createContext<PlanChanges | null>(null);

export function usePlanChanges(): PlanChanges {
  const changes = useContext(PlanChangesContext);
  if (!changes) throw new Error('usePlanChanges needs a PlanChangesProvider above it');
  return changes;
}

/**
 * Saves or drops the changes made in Plan, whatever page is open. They are kept
 * in the store: the browser's Back removes the page, and at times the whole
 * layout, and nobody can be asked about changes that went with it.
 */
export function PlanChangesProvider({ children }: { children: ReactNode }) {
  const today = useToday();
  const queryClient = useQueryClient();
  const save = useSaveBudget();
  const changed = useAppStore((s) => s.planChanges);
  const setChanged = useAppStore((s) => s.setPlanChanges);
  const [round, setRound] = useState(0);

  useEffect(() => {
    setUnsaved(changed !== null);
    return () => setUnsaved(false);
  }, [changed]);

  const discard = () => {
    save.reset();
    setChanged(null);
    setRound((last) => last + 1);
  };
  const submit = () => {
    if (!changed || budgetProblem(changed) || save.isPending) return;
    const isLocked = queryClient.getQueryData<Budget | null>(budgetKeys.current())?.locked ?? false;
    save.mutateAsync(budgetDraft(changed, today, isLocked)).then(
      () => {
        // The pages hear of the saved budget in the next batch. Before that, a first budget would be gone for a moment.
        notifyManager.schedule(() => {
          if (useAppStore.getState().planChanges === changed) discard();
        });
      },
      () => {
        // `save.isError` says so on the screen, and the changes stay.
      },
    );
  };

  return (
    <PlanChangesContext value={{ changed, setChanged, round, save, submit, discard }}>
      {children}
      <LeaveQuestion />
    </PlanChangesContext>
  );
}

/** What stands in the way of saving, or how much there is still to share out. */
export function SharedOut({ form }: { form: BudgetForm }) {
  const { t } = useTranslation();
  const money = useMoney();
  const { save } = usePlanChanges();
  const problem = budgetProblem(form);
  const free = unshared(form);
  if (save.isError) {
    return (
      <View role="alert">
        <Text size="label" weight="bold">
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
    <Text size="label" weight="bold" tone={problem ? 'neg' : 'ink'} role="status">
      {text}
    </Text>
  );
}

/** The next page starts to open before this one asks, or its place in the browser's history would be taken. */
const ASK_AFTER = 150;

/** Another page was opened with changes not saved: what should happen to them. */
function LeaveQuestion() {
  const { t } = useTranslation();
  const { changed, save, submit, discard } = usePlanChanges();
  const isAway = usePathname() !== '/budget' && changed !== null;
  const problem = changed && budgetProblem(changed);
  const [isAsking, setAsking] = useState(false);
  if (!isAway && isAsking) setAsking(false);

  useEffect(() => {
    if (!isAway) return;
    const timer = setTimeout(() => setAsking(true), ASK_AFTER);
    return () => clearTimeout(timer);
  }, [isAway]);

  return (
    <Sheet
      isQuestion
      visible={isAsking}
      onClose={() => setAsking(false)}
      title={t('plan.leaveTitle')}
      footer={
        <>
          {problem ? (
            <Button label={t('plan.goBack')} onPress={() => router.navigate('/budget')} />
          ) : (
            <Button label={t(save.isError ? 'common.retry' : 'common.save')} busy={save.isPending} onPress={submit} />
          )}
          <Button kind="secondary" label={t('plan.discard')} disabled={save.isPending} onPress={discard} />
          <Button kind="quiet" label={t('common.close')} onPress={() => setAsking(false)} />
        </>
      }
    >
      <Text>{t('plan.leaveBody')}</Text>
      {changed && (problem || save.isError) && <SharedOut form={changed} />}
    </Sheet>
  );
}
