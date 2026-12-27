# Tasks — add-wallet-sharing (mintly-app)

## State & API plumbing
- [x] `Wallet`/`WalletMember` types + `wallets.service.ts` (`GET /me/wallets`, members CRUD, visibility PATCH) + `walletKeys`.
- [x] `wallet.slice.ts`: `activeWalletId` persisted via AsyncStorage (hydrated at store creation, before domain queries fire) + `setActiveWallet` (repoints api-client header, clears the query cache).
- [x] api-client: `setWalletId` + `X-Wallet-Id` on every request (fetch + SSE stream); `WALLET_NOT_FOUND` 404 triggers a registered fallback to the own wallet.
- [x] `useWallets` / `useWalletContext` (isReadOnly, budgetHidden, canSwitch, switchWallet) / `useWalletMembers` / `useInviteMember` / `useRemoveMember` / `useSetBudgetVisibility` hooks.

## Switcher UI
- [x] `WalletSwitcher` pill + bottom sheet with Owner/Member chips and "Shared by" subtitle.
- [x] Visible on every surface: native + mobile web in the dashboard header; desktop web in the persistent sidebar (de-duped — removed the redundant dashboard top-bar copy on web).
- [x] Always renders the active-wallet name; interactive (chevron + picker) only when >1 wallet, a static label otherwise.
- [x] `ReadOnlyBanner` ("Viewing X's Wallet — read only") above the tab navigator (mobile) and content area (web); owns its top safe-area inset.

## Read-only gating
- [x] Add-transaction FAB hidden; transaction options button hidden per row.
- [x] LinkGmailCard hidden on the dashboard; monthly-note + daily-insight regenerate buttons hidden (`isAdmin && !isReadOnly`).
- [x] Chat input disabled in member context.
- [x] Plan tab: total input non-editable, lock control hidden, sliders disabled.

## Plan tab
- [x] Tab renamed Budget → Plan (mobile tab + web sidebar + screen nav title).
- [x] `MembersSection` (own wallet only): invite by email with validation, 404 → "ask them to sign up first", member list with Owner/Member chips + confirm-remove.
- [x] "Show budget values to members" toggle (shown once the wallet has members) → `PATCH /tenants/me { showBudgetToMembers }`.

## Masked budget rendering
- [x] Budget types: `totalBudget`/`balance`/`limitAmount`/category `budget` nullable + `budgetHidden`/`progressPercent`.
- [x] Plan tab: "•••" for the cap and category values; progress bars from server `progressPercent`; budget-derived hints (per-day, remaining, allocation) hidden.
- [x] Dashboard hero: "/ •••" limit, stacked bar scaled by server fill; web categories card masked the same way.
- [x] Spending-pace nulls flow through existing null-handling (variance/safe-to-spend hide themselves).

## Verification
- [x] `tsc --noEmit` clean; existing service tests green (29/29).

## Cross-repo handoff
- [ ] Requires mywallet `add-wallet-sharing` deployed first.
- [ ] Archive both change folders together.
