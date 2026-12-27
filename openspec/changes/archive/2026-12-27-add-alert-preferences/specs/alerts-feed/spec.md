# Alerts Feed — Delta

## ADDED Requirements

### Requirement: Alert preference toggles
The Plan screen's Alerts section MUST present one switch per alert kind — over-budget,
large transaction, low balance, and weekly summary — whose on/off state reflects the
account's `alertPreferences` from `/me`. A key that is unset MUST render as on. Flipping a
switch MUST apply immediately (optimistic) and persist the change via `PATCH /me`; if the
request fails the switch MUST revert to its previous state. The preferences are per-account
and MUST NOT be presented as a wallet-shared setting.

#### Scenario: Turning off over-budget alerts
- **Given** the over-budget switch is on
- **When** the user turns it off
- **Then** the switch shows off immediately and `PATCH /me` persists
  `alertPreferences.overBudget = false`

#### Scenario: Defaults to on when never set
- **Given** an account that has never changed alert preferences
- **When** the Plan screen renders the Alerts section
- **Then** all four switches render on

#### Scenario: Persist failure reverts
- **Given** the user flips a switch and the `PATCH /me` request fails
- **When** the error is handled
- **Then** the switch returns to its previous state
