import type { StateCreator } from 'zustand';
import { INITIAL_MESSAGES } from '@/mocks';
import type { ChatSlice, RootState } from '@/store/types';

export const createChatSlice: StateCreator<RootState, [], [], ChatSlice> = (set) => ({
  messages: INITIAL_MESSAGES,
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
});
