# add-app-localization

## Why
The app ships English-only — every user-facing string is hardcoded across screens (`app/(tabs)/*`, `app/(auth)/*`, dashboard components, category/month labels). Spanish-speaking users have no way to use MyWallet in their language. We need a localization layer plus a Spanish translation, a way for users to choose their language, and a sensible default for new accounts (the device language, falling back to English).

## What changes
- `localization` (ADDED): a new client capability. The app gains an i18n layer (`lib/i18n`) built on `i18n-js` + `expo-localization`. All user-facing copy resolves through a typed `t()` helper backed by `en`/`es` message catalogs. Category and month labels are localized via `useCategoryLabel`/`useMonthName`; dates via per-language `toLocaleDateString` locales. The active language lives in the Zustand store, seeded from the device locale so the first render (pre-`/me`) is already localized.
- `localization` (ADDED): the Plan page exposes a LANGUAGE section listing the supported languages (English, Español) with the active one checked. Selecting one switches the UI instantly and persists the choice to the account.
- `authentication-client` (MODIFIED): the `/me` client model carries an optional `language` preference, and a new `updateMe`/`useUpdateLanguage` mutation persists it via `PATCH /me`. On `/me` load the saved language overrides the device default (`useSyncLanguage`); a new account with no saved language keeps the device language.

## Impacted capabilities
- `localization` (ADDED)
- `authentication-client` (MODIFIED)

## Out of scope
- Languages beyond English and Spanish. The catalog and `SUPPORTED_LANGUAGES` are structured to add more, but only `en`/`es` ship now.
- Translating server-generated content (AI monthly notes, daily insights, alert titles/bodies, merchant names). These are produced backend-side from email data and are returned as-is; localizing them is a separate, model-level concern.
- Right-to-left layouts, pluralization rules beyond simple interpolation, and number/currency formatting changes (amounts stay in the existing `fmt`).

## Cross-repo
Paired with mywallet change `add-user-language-preference`, which adds the `language` field to the User model and the `PATCH /me` endpoint this client calls. The client degrades gracefully if the field is absent (falls back to device locale), so the two can land independently.
