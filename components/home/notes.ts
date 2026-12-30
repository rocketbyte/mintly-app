import { lazy } from 'react';

/** What the assistant wrote. Both Homes load it, so that it is not in the first download. */
export const NoteCard = lazy(async () => ({ default: (await import('./mintly')).NoteCard }));
export const SuggestionsCard = lazy(async () => ({ default: (await import('./mintly')).SuggestionsCard }));
