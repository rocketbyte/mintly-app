# Add a fixed app top bar (wallet switcher + profile)

## Why

Today the wallet switcher, the user's identity (greeting), and the account-menu
avatar all live **inside the dashboard's scrolling content** (`MobileDashboard`
`Header`). The consequences:

- The "whose data am I viewing" context (wallet switcher) and the account menu
  scroll away the moment the user moves down the dashboard, and they do not
  exist at all on the other tabs (Transactions, Chat, Alerts, Plan).
- The read-only state for a shared wallet is a separate banner that is easy to
  miss and not visually tied to the wallet identity.
- The time-of-day greeting ("GOOD MORNING, STARLIN") adds vertical noise above
  the fold without conveying actionable information.
- Two screens (Plan, Analysis detail) carry custom "Back" buttons. For the Plan
  tab the back button is redundant — the bottom tab bar already returns the user
  anywhere — and a stray back affordance on a top-level tab is an anti-pattern.

## What changes

- **Add a persistent, fixed top bar** rendered once in the mobile tab layout,
  pinned inside the top safe area, that does **not** scroll with screen content.
  It carries, left-to-right: the Mintly wordmark, the wallet switcher, a
  notifications (alerts) button with unread badge, and the profile/account
  button (avatar) that opens the existing account menu.
- **Surface a professional read-only notice** in that fixed bar whenever the
  user is viewing another member's wallet, replacing the standalone read-only
  banner on mobile.
- **Remove the time-of-day greeting** from the dashboard. The dashboard header
  keeps only the period picker.
- **Remove the wallet switcher and account avatar from the dashboard's scrolling
  header** — they now live in the fixed top bar.
- **Remove the "Back" button from the Plan tab.** Navigation away from Plan is
  via the bottom tab bar.
- The Analysis insight detail screen is a **pushed** full-screen route (no tab
  bar visible). Its back button is **retained** — it is the only way back.

## Impact

- Affected specs: `theming-and-layout` (new fixed-top-bar requirement; safe-area
  ownership), `dashboard` (header no longer carries identity/greeting/switcher).
- Affected code: new `components/AppTopBar.tsx`; `app/(tabs)/_layout.tsx`
  (mount the bar, drop the standalone read-only banner on mobile);
  `components/dashboard/MobileDashboard.tsx` (strip switcher/greeting/avatar,
  drop its own top inset); `app/(tabs)/{transactions,alerts,chat}.tsx` and
  `app/(tabs)/budget.tsx` (stop claiming the top safe-area inset now owned by the
  bar; remove Plan's back button); i18n catalogs (`en.ts`, `es.ts`).
- No backend coordination required — this is a pure client/presentation change.
