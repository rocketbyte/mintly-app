# add-wallet-sharing

## Why
Users want to let family members (or others) see their finances inside the
app while everyone keeps managing their own money separately. The backend
now exposes wallet memberships, an `X-Wallet-Id` acting context, read-only
member semantics, and an owner-controlled budget-visibility flag. The app
needs a friendly way to switch wallets, a clearly read-only experience when
viewing someone else's wallet, and a place for the owner to invite/remove
members and control budget visibility.

## What changes
- `wallet-sharing` (NEW capability): wallet switcher in the tabs header —
  a pill showing the active wallet ("My Wallet" / "Sarah's Wallet") opening
  a bottom sheet listing every wallet from `GET /api/me/wallets` with role
  chips. Switching sets the active wallet, sends `X-Wallet-Id` on all API
  calls, resets server-state caches, and shows a persistent "viewing —
  read-only" banner in member context. All mutating affordances (add
  transaction FAB, transaction actions menu, budget editing, Gmail link,
  analysis regenerate, chat input) are hidden or disabled in member
  context. When the wallet hides budget values, budget numbers render
  masked ("•••") while balances, amounts, and progress bars stay.
- `budget-management` (MODIFIED): the Budget tab is renamed **Plan** and
  gains a **Members & sharing** section (own wallet only): invite-by-email
  input, member list with remove, and a "Show budget values to members"
  toggle (default on) backed by `showBudgetToMembers`.
- `api-client` (MODIFIED): attaches `X-Wallet-Id` when an acting wallet is
  selected; falls back to the own wallet when the backend answers 404 for
  the acting wallet (membership revoked).

## Impacted capabilities
- `wallet-sharing` (NEW)
- `budget-management` (MODIFIED)
- `api-client` (MODIFIED)

## Cross-repo
Paired with `mywallet/openspec/changes/add-wallet-sharing/` (producer).
See `openspec.link.json`.

## Out of scope
- Email invitation accept flow (invites are auto-accepted for now).
- Editing rights for members; per-member permissions.
- Member-specific chat experience (input disabled in member context).
