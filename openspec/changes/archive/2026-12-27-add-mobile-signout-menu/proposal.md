# add-mobile-signout-menu

## Why
Sign-out is reachable on the web build (`app/(tabs)/_layout.tsx:100-103`) and buried deep inside the budget-setup screen on mobile (`app/budget-setup.tsx:128`), but there is no discoverable sign-out on the main mobile UI. Users currently have to drill into Budget Setup just to log out, which is unintuitive and isn't what the `authentication-client` capability promises. We need a discoverable trigger on the primary mobile surface (the dashboard) without restructuring the tab bar.

## What changes
- `authentication-client`: MODIFIED — the existing `Sign-out` requirement is tightened to require a discoverable trigger on mobile, reachable from the dashboard header without leaving the tab. A confirmation dialog MUST guard the action so a stray tap doesn't sign the user out. The trigger lives inside a header menu sheet that also surfaces the user's email and the theme toggle (currently web-only chrome).
- `dashboard`: MODIFIED — the mobile dashboard header MUST render an avatar/menu affordance (top-right) that opens the menu sheet. Web layout is unchanged because the sidebar already covers this.

## Impacted capabilities
- `authentication-client` (MODIFIED)
- `dashboard` (MODIFIED)

## Out of scope
- A dedicated Profile/Settings tab. Considered and rejected — adds tab-bar density for one item; the header menu is enough until there's more settings content to justify a tab.
- Removing the existing sign-out button in `budget-setup.tsx` — it can stay as a secondary path, no churn needed.
- Server-side logout endpoint / token revocation. Firebase ID tokens are stateless and short-lived; `firebase/auth.signOut()` covers it.
- Account deletion or "switch account" flows. Sign-out only.

## Cross-repo
This change is mintly-app-local (`--no-pair`). Firebase signOut is client-side and stateless, so the backend has no contract to add or modify.
