# Tasks — Account & Settings screen

## 1. Settings screen
- [x] 1.1 New `app/settings.tsx`: pushed route with header + back; renders the
      account/appearance/language/email-sync sections.
- [x] 1.2 Extract sections into `components/settings/sections.tsx` (Account,
      Appearance, Language, EmailSync).
- [x] 1.3 Shared `lib/confirm.ts` destructive-confirm helper.

## 2. Entry points
- [x] 2.1 Top-bar avatar navigates to `/settings` (remove `HeaderMenu` popover).
- [x] 2.2 Delete `components/dashboard/HeaderMenu.tsx`.
- [x] 2.3 Web sidebar: add a Settings entry; Plan icon gear → chart.
- [x] 2.4 Mobile Plan tab icon gear → chart.

## 3. Slim Plan
- [x] 3.1 Remove Account, Language, and Email-sync sections from
      `app/(tabs)/budget.tsx`; clean now-unused imports/styles/helpers.

## 4. i18n
- [x] 4.1 Add `nav.settings` and a `settings` section to `en.ts` and `es.ts`.

## 5. Verify
- [x] 5.1 `npx tsc --noEmit` passes.
- [x] 5.2 `openspec validate add-account-settings-screen` passes.
