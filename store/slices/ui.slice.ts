import type { StateCreator } from 'zustand';
import type { RootState, UiSlice } from '@/store/types';

export const createUiSlice: StateCreator<RootState, [], [], UiSlice> = (set) => ({
  isDark: false,
  setDark: (isDark) => set({ isDark }),
  toggleDark: () => set((state) => ({ isDark: !state.isDark })),
});
