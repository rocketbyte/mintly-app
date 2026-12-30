import { useState } from 'react';
import { Button, Notice, Sheet } from '@/components/primitives';
import { freeColor } from '@/constants/card-colors';
import { useCreditCards, useSaveCreditCard } from '@/hooks/use-credit-cards';
import { useOpening } from '@/hooks/use-opening';
import { useToday } from '@/hooks/use-today';
import { errorMessage } from '@/lib/api-error';
import {
  cardToForm,
  closingDateOptions,
  dayOf,
  emptyCardForm,
  formToDraft,
  formToUpdate,
  validateCardForm,
  withClosingDate,
  type CardFormValues,
} from '@/lib/card-form';
import { useTranslation } from '@/lib/i18n';
import type { Day } from '@/lib/period';
import type { CreditCard } from '@/types';
import { BalanceToday, Details, Statement, Terms, type PartProps } from './CardFormParts';

/** Fields under "More details"; an error in one opens it. */
const DETAIL_FIELDS: (keyof CardFormValues)[] = [
  'overduePrincipal', 'issuer', 'cardholderName', 'expiry', 'minimumPaymentPercent', 'lateFeeValue', 'overLimitFeeValue',
];

export type CardFormTarget = { mode: 'new' } | { mode: 'edit' | 'balance'; card: CreditCard };

export interface CardFormSheetProps {
  /** What to edit, or null when closed. `balance` only asks for what the bank shows today. */
  target: CardFormTarget | null;
  onClose: () => void;
  onSaved: (card: CreditCard) => void;
}

/** A new card starts with a colour that no other has. */
function initialValues(target: CardFormTarget, today: Day, cards: CreditCard[]): CardFormValues {
  if (target.mode === 'new') return { ...emptyCardForm(), color: freeColor(cards) };
  const values = cardToForm(target.card);
  return target.mode === 'edit'
    ? values
    : withClosingDate(values, closingDateOptions(target.card.statementDay, today)[0], target.card);
}

export function CardFormSheet(props: CardFormSheetProps) {
  const opening = useOpening(props.target !== null);
  if (opening === 0) return null;
  return <CardForm key={opening} {...props} />;
}

function CardForm({ target, onClose, onSaved }: CardFormSheetProps) {
  const { t } = useTranslation();
  const save = useSaveCreditCard();
  const today = useToday();

  // Kept while the sheet leaves the screen.
  const [shown] = useState(target!);
  const card = shown.mode === 'new' ? undefined : shown.card;
  const isEdit = shown.mode === 'edit';
  const isBalance = shown.mode === 'balance';

  const cards = useCreditCards().data ?? [];
  const [initial] = useState(() => initialValues(shown, today, cards));
  const [values, setValues] = useState(initial);
  const [isTried, setTried] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const errors = isTried ? validateCardForm(values, card, !isEdit) : {};

  const submit = () => {
    setTried(true);
    const found = validateCardForm(values, card, !isEdit);
    if (Object.keys(found).length > 0) {
      if (DETAIL_FIELDS.some((name) => found[name])) setShowDetails(true);
      return;
    }
    if (!card) {
      save.mutate({ draft: formToDraft(values) }, { onSuccess: onSaved });
      return;
    }
    const updates = formToUpdate(values, card);
    if (Object.keys(updates).length === 0) onClose();
    else save.mutate({ id: card.id, updates }, { onSuccess: onSaved });
  };

  const statementDay = dayOf(values.statementDay);
  const closingDates = statementDay === null ? [] : closingDateOptions(statementDay, today);
  if (card && card.statementDay === statementDay && !closingDates.includes(card.statement.closingDate)) {
    closingDates.push(card.statement.closingDate);
  }

  const part: PartProps = {
    values,
    update: setValues,
    field: (name, clean = (text) => text) => ({
      value: values[name],
      onChangeText: (text) => setValues((current) => ({ ...current, [name]: clean(text) })),
      error: errors[name] && t(`cards.errors.${errors[name]}`),
    }),
    closingDates,
  };

  return (
    <Sheet
      visible={target !== null}
      onClose={onClose}
      isUnsaved={target !== null && JSON.stringify(values) !== JSON.stringify(initial)}
      title={t(isBalance ? 'cards.updateBalance' : isEdit ? 'cards.edit' : 'cards.add')}
      footer={<Button label={t('common.save')} busy={save.isPending} onPress={submit} style={{ flex: 1 }} />}
    >
      {save.isError && (
        <Notice kind="bad" live title={t('cards.form.saveError')}>
          {errorMessage(save.error, t)}
        </Notice>
      )}
      {!isBalance && <Terms {...part} card={card} today={today} />}
      {isEdit ? closingDates.length > 0 && <Statement {...part} card={card} /> : <BalanceToday {...part} />}
      {!isBalance && (
        <Button
          kind="quiet"
          icon={showDetails ? 'up' : 'down'}
          label={t(showDetails ? 'cards.form.fewerDetails' : 'cards.form.moreDetails')}
          onPress={() => setShowDetails(!showDetails)}
          style={{ alignSelf: 'flex-start' }}
        />
      )}
      {showDetails && <Details {...part} />}
    </Sheet>
  );
}
