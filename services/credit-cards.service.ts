import { apiClient, type RequestOptions } from '@/lib/api-client';
import type { CardsProjection, CreditCard, CreditCardDraft, CreditCardUpdate, PaymentPreview } from '@/types';

export async function getCreditCards(options?: RequestOptions): Promise<CreditCard[]> {
  const { creditCards } = await apiClient.get<{ creditCards: CreditCard[] }>('/credit-cards', options);
  return creditCards;
}

export async function createCreditCard(draft: CreditCardDraft): Promise<CreditCard> {
  const { creditCard } = await apiClient.post<{ creditCard: CreditCard }>('/credit-cards', draft);
  return creditCard;
}

export async function updateCreditCard(id: string, updates: CreditCardUpdate): Promise<CreditCard> {
  const { creditCard } = await apiClient.patch<{ creditCard: CreditCard }>(`/credit-cards/${id}`, updates);
  return creditCard;
}

export async function deleteCreditCard(id: string): Promise<void> {
  await apiClient.del(`/credit-cards/${id}`);
}

/** What paying everything, the minimum or nothing does over the next 12 months. */
export const getCardsProjection = (options?: RequestOptions): Promise<CardsProjection> =>
  apiClient.get<CardsProjection>('/credit-cards/projection?months=12', options);

/** What paying `amount` today would do. Changes nothing, so members can use it too. */
export async function previewCardPayment(
  id: string,
  amount: number,
  options?: RequestOptions,
): Promise<PaymentPreview> {
  const { preview } = await apiClient.get<{ preview: PaymentPreview }>(
    `/credit-cards/${id}/payment-preview?amount=${amount}`,
    options,
  );
  return preview;
}
