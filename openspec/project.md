# Mintly App — Project Context

## What this is

Mintly is the user-facing client for the [MyWallet](../../mywallet/) backend: a single Expo Router 6 codebase targeting **iOS, Android, and Web**. The backend has no UI; this repo is the only place real humans see MyWallet's data.

## Tech Stack

- **Framework:** Expo SDK 54, React Native 0.81, React 19
- **Router:** Expo Router 6 (file-based, supports `.web.tsx` overrides)
- **Web target:** React Native Web (`react-native-web`)
- **Auth:** Firebase Authentication Web SDK (email/password + Google popup on web)
- **State:** Zustand (one root store, sliced)
- **Networking:** Custom `apiClient` over `fetch` for REST + `XMLHttpRequest` for SSE streaming
- **AI streaming:** SSE consumed from `POST /api/chat`
- **Styling:** StyleSheet objects; light/dark theme tokens in `constants/`
- **Fonts:** Inter + JetBrains Mono via `@expo-google-fonts/*`
- **SVG:** `react-native-svg`
- **Build:** EAS Build (`eas.json`) for native; Firebase Hosting (`firebase.json`) for web
- **Package manager:** Yarn 1.x

## Top-level layout

```
mintly-app/
├── app/                 # Expo Router screens
│   ├── _layout.tsx      # Root: fonts, auth bootstrap, route gating
│   ├── (auth)/          # Sign-in screens (mobile + .web variant)
│   ├── (tabs)/          # Authenticated tabs: dashboard, transactions, chat, alerts
│   ├── onboarding.tsx
│   └── budget-setup.tsx
├── components/          # Reusable presentational components
├── constants/           # Color tokens, theme, layout
├── hooks/               # Custom hooks (auth form, dashboard data, breakpoint)
├── lib/                 # firebase, api-client, period helpers, error mapping
├── services/            # API wrapper functions (one file per backend domain)
├── store/               # Zustand store + slices + selectors
├── types/               # Shared TypeScript types mirroring the API contract
├── assets/              # Fonts, icons, splash, images
└── openspec/            # ← This system
```

## Non-Negotiable Conventions

- **No client-supplied tenant ids.** The server derives the tenant from the Firebase ID token. The client MUST NEVER append `userId` to API URLs or bodies.
- **camelCase API DTOs.** Every payload to/from the backend uses camelCase.
- **One Zustand store.** Composed from slices. No parallel Redux/Context for global state.
- **Web vs native via Expo Router overrides.** When a screen needs a different layout for web, ship a `screen.web.tsx` next to `screen.tsx`. Never branch on `Platform.OS` inside shared screens unless the divergence is trivial.
- **Auth state gates routing.** The root layout owns redirects based on `AuthStatus`. Individual screens MUST NOT redirect on auth changes themselves.
- **SSE for chat.** All assistant streaming MUST go through `apiClient.streamPost`. Components consume events, not raw bytes.

## How the App Talks to the Backend

- **Base URL:** `process.env.EXPO_PUBLIC_API_URL` + `/api`. Falls back to `http://localhost:3000/api`.
- **Auth header:** `Authorization: Bearer <firebaseIdToken>`. Re-mints on 401 once before surfacing the error.
- **Endpoints used (current):**
  - `GET /me`, `GET /tenants/me`, `PATCH /tenants/me`
  - `GET /transactions`, `POST /transactions`, `PATCH /transactions/:id`, `DELETE /transactions/:id`, `GET /transactions/balance`
  - `GET /budgets/current`, `POST /budgets`, `PATCH /budgets/:id`
  - `GET /credit-cards`, `POST /credit-cards`, `PATCH /credit-cards/:id`, `DELETE /credit-cards/:id`, `GET /credit-cards/:id/payment-preview`
  - `GET /alerts`, `PATCH /alerts/:id/read`
  - `POST /chat` (SSE)
  - `POST /auth/connect` (Gmail OAuth start), `GET /gmail/status/me`

## Auth Flow Summary

1. Root layout calls `bootstrapAuth()` once on mount.
2. Firebase `onAuthStateChanged` fires.
3. If signed in: install token provider on `apiClient`, then serially call `/me` then `/tenants/me` (sequential to avoid the backend's first-sight tenant provisioning race), then fan out `fetchTransactions`, `fetchBudget`, `fetchAlerts`, `fetchDashboard`.
4. If signed out: clear store, clear token provider, redirect to `(auth)`.
5. Hard fallback: if Firebase never reports state within 5 seconds, force `Unauthenticated` so the UI renders.

## Companion Repo

Backend lives at `../mywallet`. Cross-repo coordination is handled by `scripts/openspec-sync.mjs` and the `openspec.link.json` convention — see `AGENTS.md` for the workflow.

## Shared Capabilities

A shared capability is a cross-repo contract owned by ONE repo. The other repo carries a thin reference stub. Stubs declare their source via `> **Source of truth:** ...` at the top of the stub spec. `openspec-sync check` verifies the link.

| Capability                       | Owner       | This repo's role |
|----------------------------------|-------------|------------------|
| `api-conventions`                | mywallet    | Stub describes how `api-client` honors the envelope and auth header |
| `tenancy`                        | mywallet    | Stub describes how role gates UI affordances |
| `chat-experience` (SSE contract) | mywallet `chat-assistant` owns event vocabulary | Repo-local UI requirements live here |
| `alerts-feed`                    | mywallet `alerts` owns `kind` enum | Repo-local rendering rules live here |
| `budget-management`              | mywallet `budgets` owns budget shape | Repo-local UI rules live here |

New shared capabilities are added via an OpenSpec change that updates this table on both sides.

## How to Coordinate Changes

```bash
# from this repo's root:
node scripts/openspec-sync.mjs propose <change-id>   # scaffolds both repos
node scripts/openspec-sync.mjs check                  # validates linkage
node scripts/openspec-sync.mjs archive <change-id>    # archives both
```

CI runs `openspec-sync check` on every PR touching `openspec/`. A PR that adds a paired change folder without a sibling MUST fail this check.
