# Tasks — add-sender-watchlist

## Implementation
- [x] `services/senders.service.ts`: `WatchedSender` type + `getSenders` / `addSender(value, source?)` / `removeSender(id)`.
- [x] `hooks/use-senders.ts`: TanStack query + add/remove mutations with cache updates; query key in `lib/query-keys.ts`.
- [x] Settings: `SenderWatchlistSection` in `components/settings/sections.tsx` — list with remove, add input with inline validation error, empty-list warning, read-only in member context; mount in `app/settings.tsx`.
- [x] Onboarding: insert a bank-senders step (emoji 🏦) after the email-connect step in `app/onboarding.tsx`, with an input + added-entries chips wired to the add mutation (`source: "onboarding"`).
- [x] i18n: en/es strings for the section, warning, onboarding step, placeholders, and errors.

## Verification
- [x] `npx tsc --noEmit` and `npm test` pass.
- [ ] Manual: add address + domain entries, remove one, relaunch — list persists from the API.
- [ ] Manual: empty list shows the warning; member context hides add/remove.
- [ ] Manual: onboarding step saves senders and Skip still exits the flow.

## Cross-repo handoff
- [ ] Backend watchlist API + gate deployed (and backfill run) before this ships.
- [ ] Archive both change folders the same day.
