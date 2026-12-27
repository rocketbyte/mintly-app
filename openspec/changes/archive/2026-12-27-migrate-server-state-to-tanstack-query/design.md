# Design — migrate-server-state-to-tanstack-query

## The boundary: who owns what

| State | Owner | Why |
|-------|-------|-----|
| me, tenant | TanStack Query | Server resources; cached, revalidated |
| transactions (paged), supported categories | TanStack Query | Server; infinite list + static list |
| balance, dashboard transactions | TanStack Query | Server; keyed by period |
| alerts | TanStack Query | Server |
| budget (current) | TanStack Query *(already)* | Server |
| analyses: daily latest, monthly latest, by-id, list | TanStack Query | Server |
| gmail link status | TanStack Query | Server |
| `authStatus` + Firebase session, sign in/up/out | Zustand `AuthSlice` | SDK/session state, not a REST cache |
| `isDark` | Zustand `UiSlice` | Client preference |
| chat messages, `isStreaming`, `streamingMessageId` | Zustand `ChatSlice` | Streaming UI buffer |
| selected `dashboardPeriod` | Zustand (UI) | User selection, drives query keys |

**Rule:** if it came from an HTTP response, it lives in the Query cache and is
read via a hook. If it is a UI selection, a session flag, or a stream buffer, it
lives in Zustand.

## Query-key registry

A single `lib/query-keys.ts` exports hierarchical key factories so invalidation
is precise and typo-proof. Shape:

```
meKeys.me                     = ['me']
tenantKeys.tenant             = ['tenant']
txKeys.all                    = ['transactions']
txKeys.list(filters)          = ['transactions','list', filters]
txKeys.categories             = ['transactions','categories']
balanceKeys.range(period)     = ['balance', startDate, endDate]
dashboardKeys.transactions(p) = ['dashboard','transactions', p]
alertKeys.all                 = ['alerts']
budgetKeys.current()          = ['budget','current']   (existing, re-homed)
analysisKeys.dailyLatest      = ['analyses','daily','latest']
analysisKeys.monthlyLatest    = ['analyses','monthly','latest']
analysisKeys.detail(id)       = ['analyses','detail', id]
analysisKeys.list(query)      = ['analyses','list', query]
gmailKeys.statusMe            = ['gmail','status','me']
```

## Enabling / the bootstrap race

`authStatus` (Zustand) is the gate. Domain hooks compute `enabled` reactively:

- `useMe`: `enabled = authStatus === Authenticated`
- `useTenant` and **every** domain query: `enabled = authStatus === Authenticated && meQuery.isSuccess`

Gating all domain queries behind a successful `/me` reproduces today's guarantee
that `/me` runs alone first (the backend upserts user+tenant on first authed
request; parallel first calls race the unique index and 401). A small
`useSessionReady()` hook returns that boolean and is reused by all domain hooks.

## Mutations & invalidation matrix

All writes go through `useMutation`. Optimistic where a snappy UI matters, with
rollback from the captured context on error.

| Mutation | Cache effect |
|----------|--------------|
| create transaction | invalidate `txKeys.all`, `balanceKeys`, `dashboardKeys`, `budgetKeys.current` |
| update transaction | optimistic patch in every `txKeys.list` + dashboard; on settle invalidate `txKeys.all`, `balanceKeys`, `budgetKeys.current` |
| delete transaction | optimistic remove; on settle invalidate same set as update |
| mark alert read | optimistic flag flip in `alertKeys.all`; invalidate on error |
| save budget | `setQueryData(budgetKeys.current)` *(existing)* |
| run daily analysis | poll to completion, then invalidate `analysisKeys.dailyLatest` + `analysisKeys.list` |
| run monthly analysis | poll, then invalidate `analysisKeys.monthlyLatest` |
| chat auto-log expense | call create-transaction service, then invalidate `txKeys.all` + `balanceKeys` |

Because the dashboard balance, the transactions list, and the budget spent totals
all derive from the same invalidated keys, a single edit anywhere reconciles every
screen — the consistency goal.

## Non-React access

`chat.slice` and the auth listener are not React components but need the cache.
They import the singleton `queryClient` (the auth slice already does this for
budget) and call `invalidateQueries` / `clear()` directly.

## Sign-out

The Firebase listener, on `user === null`, calls `queryClient.clear()` (drops all
cached server state) and resets the chat slice. This replaces the per-slice manual
resets and guarantees a different user signing in next sees nothing stale.

## Migration mechanics

- New hooks live in `hooks/` (`use-me`, `use-transactions`, `use-balance`,
  `use-alerts`, `use-gmail-status`, `use-analysis`); `useBudget` stays.
- Role helpers `useIsAdmin/useIsGuest/useUserRole` are re-implemented on top of
  `useMe()` and re-exported from `@/store` so call sites keep their import.
- The `transactions`, `alerts`, and `dashboard` Zustand slices are deleted; the
  `analysis` `useEffect` hooks and the inline fetches in `LinkGmailCard` /
  `analysis/[id]` are replaced by query hooks.
- Defaults stay conservative (`staleTime: 30s`, `retry: 1`, no window-focus
  refetch globally); the dashboard's focus-staleness behavior is met by an
  explicit refetch-on-focus for its queries.

## Alternatives considered

- **Keep everything in Zustand, add manual cross-slice sync.** Rejected: that is
  re-implementing a query cache by hand — dedup, invalidation, revalidation — and
  is exactly the inconsistency we're removing.
- **Move chat/theme into Query too.** Rejected: they are not server resources;
  Query would be the wrong tool and add ceremony.
