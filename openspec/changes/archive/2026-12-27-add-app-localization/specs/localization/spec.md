# Localization — Delta

## ADDED Requirements

### Requirement: Localized UI strings
The app MUST render all user-facing copy through a localization layer rather than hardcoded literals. A typed `t(key)` helper MUST resolve keys against per-language message catalogs (`en`, `es`), and the catalogs MUST share an identical key structure so a missing translation is a build-time error. When a key is missing in the active language, the layer MUST fall back to English rather than rendering the raw key.

Category labels and month names MUST be localized through dedicated helpers, and dates rendered for display MUST use a locale appropriate to the active language.

#### Scenario: A screen renders in the active language
- **Given** the active language is Spanish
- **When** any localized screen renders
- **Then** its labels, buttons, placeholders, category names, and month names appear in Spanish

#### Scenario: Missing translation falls back to English
- **Given** a key exists in the English catalog but not the Spanish one
- **When** that key is rendered with Spanish active
- **Then** the English string is shown (never the raw key)

### Requirement: Default language for new accounts
On first use — before any saved preference is known — the app MUST select the device's preferred language when it is one the app supports, and MUST fall back to English otherwise. This default MUST apply to the very first render so the user never sees a flash of the wrong language.

#### Scenario: Device language is supported
- **Given** a new account on a device set to Spanish
- **When** the app first renders
- **Then** the UI is in Spanish without the user choosing anything

#### Scenario: Device language is unsupported
- **Given** a device set to a language the app does not ship (e.g. French)
- **When** the app first renders
- **Then** the UI is in English

### Requirement: Language selection in the Plan page
The Plan page MUST expose a language control listing the supported languages with the active one indicated. Selecting a language MUST switch the entire UI immediately (no reload) and MUST persist the choice to the user's account. The control MUST be available to wallet members (it is a personal preference, not wallet data).

#### Scenario: User switches language
- **Given** the user is viewing the Plan page in English
- **When** they select "Español"
- **Then** the UI re-renders in Spanish immediately and the choice is saved to their account

#### Scenario: Saved language is restored on another device
- **Given** the user previously chose Spanish on one device
- **When** they sign in on another device
- **Then** the app loads in Spanish once `/me` resolves, regardless of that device's locale
