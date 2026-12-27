# State Management — Delta

## MODIFIED Requirements

### Requirement: Single root store
The app MUST hold **client-only** state in one Zustand store composed from
slices: authentication/session, UI theme, chat streaming state, and the selected
dashboard period. **Server state** (any data originating from an HTTP response)
MUST NOT be held in the Zustand store; it MUST be owned by the TanStack Query
cache and read through query hooks. Components MUST NOT define parallel global
stores for the same data, nor cache server responses in component state.

#### Scenario: An edit on one screen reflects on the others
- **Given** the dashboard balance, the transactions list, and the budget spent total are all visible across screens
- **When** the user edits a transaction's amount or type
- **Then** after the mutation settles, every screen reflects the change because they read from the same invalidated query caches, with no manual cross-screen wiring

### Requirement: Slice catalog
The Zustand store MUST expose exactly these client-state slices: `AuthSlice`,
`ChatSlice`, `UiSlice`, and the selected dashboard period. It MUST NOT expose
`TransactionsSlice`, `BudgetSlice`, `AlertsSlice`, or `DashboardSlice` holding
server data — those resources are owned by TanStack Query. Each remaining slice
owns its own client state and actions.

### Requirement: Loading flags belong to their data source
Async progress for server data (list loading, pagination `isFetchingMore`,
mutation pending) MUST be derived from the owning TanStack Query/mutation hook
(`isPending`, `isFetchingNextPage`, etc.), not duplicated in the store or in
component state. Streaming progress for chat (`isStreaming`) MUST remain in the
`ChatSlice`, since the stream buffer is client state.

### Requirement: Selectors for derived data
Derived values MUST be expressed once and shared. Derivations over **client**
state (e.g. theme) stay as Zustand selectors. Derivations over **server** state
(user role from `me`, unread alerts count, balance projections) MUST be exposed
as hooks built on the relevant query (e.g. `useIsAdmin` reads `useMe()`).
Components MUST NOT recompute the same derivation inline across screens.

#### Scenario: Role gate needed in two places
- **Given** the dashboard and the analysis detail screen both gate an action on admin role
- **When** they check the role
- **Then** both call the same `useIsAdmin()` hook, which derives from the single `me` query cache

### Requirement: Mutations go through query mutations or slice actions
A component MUST NOT mutate server state by calling a service directly and hoping
other screens catch up. Every server write MUST go through a `useMutation` that
updates/invalidates the relevant query caches. Every client-state change MUST go
through an action on its Zustand slice. Components MUST NOT call `set(state => …)`
directly.

### Requirement: Sign-out resets state
The sign-out flow MUST clear all server state by clearing the TanStack Query
cache, and MUST reset user-scoped client state (chat messages). After sign-out no
cached transaction, budget, alert, analysis, balance, or profile data may remain,
so a subsequent sign-in by a different user starts clean.

#### Scenario: Second user signs in
- **Given** user A was signed in and their data was cached
- **When** A signs out and user B signs in
- **Then** the query cache was cleared on sign-out, so B never sees A's transactions, budget, or analyses

## ADDED Requirements

### Requirement: Shared query-key registry
All query keys MUST come from a single shared registry of hierarchical key
factories (e.g. `txKeys.list(filters)`, `analysisKeys.dailyLatest`). Hooks and
mutations MUST reference the registry rather than inlining string-array keys, so
invalidation targets are precise and consistent.

#### Scenario: Invalidating after a transaction write
- **Given** a transaction is created, updated, or deleted
- **When** the mutation settles
- **Then** it invalidates the transaction, balance, dashboard, and current-budget keys from the registry, and the affected screens refetch

### Requirement: Server reads are deduped and cached
Reading the same server resource from multiple mounted components MUST result in a
single in-flight request and a single shared cache entry (TanStack Query
deduplication). A remount within the configured stale window MUST serve cached
data without a new request.

#### Scenario: Two dashboards read the budget
- **Given** the budget glance and the budget screen are both reading the current budget
- **When** they mount
- **Then** they share one `budget/current` cache entry and do not issue duplicate requests
