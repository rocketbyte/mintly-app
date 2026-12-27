# Authentication (Client) — Delta

## MODIFIED Requirements

### Requirement: The `/me` client model carries the language preference
The client `Me` model MUST include an optional `language` field reflecting the account's saved UI language. The client MUST expose a way to update it (`updateMe` → `PATCH /me`) and a mutation hook (`useUpdateLanguage`) that updates the language optimistically, persists it, writes the result into the `/me` cache, and reverts on failure.

Once `/me` resolves, the saved `language` (when present) MUST override the device-locale default in client state. When `/me` carries no language (a new account), the device default MUST be preserved — provisioning MUST NOT be burdened with writing a language back as a side effect.

#### Scenario: Saved language overrides the device default after sign-in
- **Given** an account whose saved language is Spanish on a device set to English
- **When** `/me` resolves
- **Then** the UI switches to Spanish

#### Scenario: New account with no saved language keeps the device language
- **Given** a new account with no `language` on `/me`, on a Spanish device
- **When** `/me` resolves
- **Then** the UI stays in Spanish (the device default), and no language write is forced onto the provisioning path

#### Scenario: Update failure reverts the optimistic switch
- **Given** the user selects Spanish and the `PATCH /me` request fails
- **When** the error is handled
- **Then** the UI reverts to the previously active language
