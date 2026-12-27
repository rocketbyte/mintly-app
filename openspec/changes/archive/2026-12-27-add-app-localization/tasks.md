# Tasks — add-app-localization

## Implementation
- [x] Add deps: `i18n-js`, `expo-localization`.
- [x] `lib/i18n/languages.ts` — `SUPPORTED_LANGUAGES`/`Language`, `DEFAULT_LANGUAGE`, `LANGUAGE_LABELS`, `DATE_LOCALES`, `isLanguage`, `resolveDeviceLanguage` (device locale → supported language).
- [x] `lib/i18n/messages/en.ts` (typed source of truth) + `es.ts` (`Messages`-typed mirror so a missing key is a compile error).
- [x] `lib/i18n/index.ts` — shared `i18n` instance (`enableFallback`), derived `TranslationKey` dot-path union.
- [x] `lib/i18n/useTranslation.ts` — `useTranslation` (reads store `language`, points `i18n.locale`, returns typed `t`), plus `useMonthName` and `useCategoryLabel` helpers.
- [x] Store: `language` + `setLanguage` on the UI slice, seeded from `resolveDeviceLanguage()`.
- [x] `Me.language` type; `updateMe` service (`PATCH /me`); `useUpdateLanguage` (optimistic, reverts on error) and `useSyncLanguage` (applies saved `/me` language) in `hooks/use-language.ts`; mounted via `LanguageSync` in the root layout.
- [x] Plan page LANGUAGE section (`app/(tabs)/budget.tsx`) — picker wired to `useUpdateLanguage`, editable for members too.
- [x] Translate strings → `t()`: navigation (`(tabs)/_layout.tsx`), Plan (`budget.tsx`), web + mobile dashboards, transactions, alerts, chat, auth (mobile + web), analysis detail (`analysis/[id].tsx`), category + month labels.
- [x] Translate remaining secondary surfaces: onboarding, HeaderMenu, WalletSwitcher/ReadOnlyBanner, LinkGmailCard, AddTransactionSheet, TransactionActionsMenu, TransactionFiltersBar, MembersSection, InfoSheet, recent-transactions.web, biometric-overlay, and the dashboard-stat / transaction-option explanation constants (now localized hooks `useDashboardStatExplanations` / `useTransactionExplanations`).

## Tests
- [x] `services/__tests__/i18n.test.ts` — en/es catalogs have identical key sets; `resolveDeviceLanguage` falls back to English for unsupported locales; placeholder parity per key.
- [ ] Component test: selecting a language in the Plan picker calls `useUpdateLanguage` and flips the active check.

## Cross-repo handoff
- Paired with mywallet `add-user-language-preference` (`PATCH /me` + User `language`). Client falls back to device locale when the field is absent, so ordering is flexible.
