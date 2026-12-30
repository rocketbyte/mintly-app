/**
 * The code of each place of the bar but Home. Its page loads it when it is opened, and
 * Home does before that, once it has nothing else to do.
 */
export const placeCode = {
  activity: async () => (await import('@/components/transactions/TransactionsScreen')).TransactionsScreen,
  spending: async () => (await import('@/components/analysis/AnalysisScreen')).AnalysisScreen,
  cards: async () => (await import('@/components/cards/CardsScreen')).CardsScreen,
  assistant: async () => (await import('@/components/chat/ChatScreen')).ChatScreen,
};
