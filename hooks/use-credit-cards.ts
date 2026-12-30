import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCreditCard,
  deleteCreditCard,
  getCardsProjection,
  getCreditCards,
  previewCardPayment,
  updateCreditCard,
} from '@/services';
import { creditCardKeys } from '@/lib/query-keys';
import { invalidateTransactionDependents } from '@/lib/invalidate-transactions';
import { useSessionReady } from '@/hooks/use-me';
import type { CreditCard, CreditCardDraft, CreditCardUpdate, PaymentPreview } from '@/types';

export const creditCardsQuery = queryOptions({
  queryKey: creditCardKeys.list(),
  queryFn: ({ signal }): Promise<CreditCard[]> => getCreditCards({ signal }),
});

/** The wallet's cards with what each one owes today. */
export function useCreditCards(enabled = true) {
  const ready = useSessionReady();
  return useQuery({ ...creditCardsQuery, enabled: ready && enabled });
}

/** What the cards add and leave over the next months, for three ways of paying them. */
export function useCardsProjection(enabled = true) {
  const ready = useSessionReady();
  return useQuery({
    queryKey: creditCardKeys.projection(),
    queryFn: ({ signal }) => getCardsProjection({ signal }),
    enabled: ready && enabled,
  });
}

/** What paying `amount` would do; the last answer for the same card stays while the next loads. */
export function usePaymentPreview(cardId: string, amount: number | null) {
  return useQuery<PaymentPreview>({
    queryKey: creditCardKeys.preview(cardId, amount ?? 0),
    queryFn: ({ signal }) => previewCardPayment(cardId, amount!, { signal }),
    enabled: amount !== null && amount >= 0.01,
    placeholderData: (previous, query) => (query?.queryKey[2] === cardId ? previous : undefined),
  });
}

/**
 * Creates a card, or updates the one with `id`. Registering links past
 * transactions to the card, so every figure derived from them is refetched too.
 */
export function useSaveCreditCard() {
  const qc = useQueryClient();
  return useMutation<CreditCard, Error, { draft: CreditCardDraft } | { id: string; updates: CreditCardUpdate }>({
    mutationFn: (input) =>
      'id' in input ? updateCreditCard(input.id, input.updates) : createCreditCard(input.draft),
    onSuccess: (saved) => {
      qc.setQueryData<CreditCard[]>(creditCardKeys.list(), (cards = []) =>
        cards.some((c) => c.id === saved.id)
          ? cards.map((c) => (c.id === saved.id ? saved : c))
          : [...cards, saved],
      );
      invalidateTransactionDependents(qc);
    },
  });
}

export function useDeleteCreditCard() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id) => deleteCreditCard(id),
    onSuccess: (_result, id) => {
      qc.setQueryData<CreditCard[]>(creditCardKeys.list(), (cards) => cards?.filter((c) => c.id !== id));
      invalidateTransactionDependents(qc);
    },
  });
}
