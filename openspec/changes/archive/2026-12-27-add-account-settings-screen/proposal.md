# Add a dedicated Account & Settings screen

## Why

The Plan tab had become two screens in one: budget planning *and* a grab-bag of
account settings (signed-in identity, sign-out, language, email sync). That
violates the principle of matching the system to the user's mental model — a tab
named "Plan" with a gear icon should be about budgeting, not account
preferences. The fixed top bar's profile avatar also opened a small popover menu
that duplicated some of this.

Now that the app has a persistent profile avatar in the top bar, the
recommended information architecture is a dedicated **Account & Settings**
screen reached from that avatar, with Plan reduced to budgeting only.

## What changes

- Add a dedicated **Account & Settings** screen (`/settings`), a pushed
  full-screen route with its own header and back affordance. It hosts: Account
  (signed-in email + sign-out), Appearance (light/dark), Language, and Email sync
  (Gmail connect status + disconnect).
- The fixed top bar's **profile avatar navigates to this screen** instead of
  opening a popover menu (the popover/`HeaderMenu` is removed).
- On web, the sidebar gains a **Settings** entry; the Plan entry's icon changes
  from a gear to a chart so the gear now unambiguously means settings. The mobile
  Plan tab icon likewise changes to a chart.
- The **Plan** screen is reduced to budgeting only (total, category limits,
  members, alerts). Account, Language, and Email-sync sections are removed from
  Plan — they now live in Settings.

## Impact

- Affected specs: `theming-and-layout` (top-bar profile action + new Settings
  screen), `budget-management` (Plan scope reduced).
- Affected code: new `app/settings.tsx`, new `components/settings/sections.tsx`,
  new `lib/confirm.ts`; `components/AppTopBar.tsx` (avatar → /settings; remove
  `HeaderMenu`); deleted `components/dashboard/HeaderMenu.tsx`;
  `app/(tabs)/_layout.tsx` (sidebar Settings entry, Plan icons); slimmed
  `app/(tabs)/budget.tsx`; i18n catalogs.
- No backend change. Supersedes the placement (Plan → Settings) introduced by
  `add-gmail-disconnect-button`.
