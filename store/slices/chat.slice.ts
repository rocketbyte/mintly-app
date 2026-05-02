import type { StateCreator } from 'zustand';
import type { ChatSlice, RootState } from '@/store/types';

export const createChatSlice: StateCreator<RootState, [], [], ChatSlice> = (set) => ({
  messages: [],
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
});
