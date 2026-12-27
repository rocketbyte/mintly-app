# App Bootstrap — Delta

## MODIFIED Requirements

### Requirement: Authenticated bootstrap order
On confirmed authentication the app MUST, in order:

1. Install the API client's token provider (resolving the current Firebase ID
   token, honoring `forceRefresh`).
2. Set `authStatus` to `Authenticated` in the store.

Domain data MUST then load declaratively through TanStack Query `enabled` gates
rather than an imperative fan-out:

3. The `/me` query is enabled by `authStatus === Authenticated` and runs first.
4. The `/tenants/me` query and every other domain query (transactions, balance,
   dashboard, alerts, budget, analyses, gmail status) are enabled only once the
   `/me` query has succeeded.

Gating all domain queries behind a successful `/me` preserves the backend's
first-sight provisioning guarantee: `/me` is the sole initial authed request, so
two requests never race the tenant unique index. The auth listener MUST NOT
itself call domain fetch functions.

#### Scenario: First sign-in of a brand-new user
- **Given** a user authenticating for the first time
- **When** the bootstrap runs
- **Then** `/me` is the only authed request issued until it succeeds, after which `/tenants/me` and the domain queries fire — so tenant provisioning never races

#### Scenario: Returning user cold start
- **Given** a returning user with a cached Firebase session
- **When** `authStatus` flips to Authenticated
- **Then** `/me` resolves and the dashboard's queries (balance, transactions, budget) populate from cache or network without any manual fetch call in the auth layer

## ADDED Requirements

### Requirement: Sign-out tears down server state via the cache
The sign-out path (Firebase listener observing a null user) MUST clear the
TanStack Query cache and reset user-scoped client state (chat messages), then set
`authStatus` to `Unauthenticated`. It MUST NOT need to null out per-resource store
fields, because server resources no longer live in the store.

#### Scenario: Sign-out clears everything cached
- **Given** a signed-in user with cached transactions, budget, and analyses
- **When** they sign out
- **Then** the query cache is cleared and chat history is reset, leaving no user-scoped data in memory
