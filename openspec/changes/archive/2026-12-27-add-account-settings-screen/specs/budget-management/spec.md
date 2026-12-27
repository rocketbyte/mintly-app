# Budget Management — Delta

## ADDED Requirements

### Requirement: Plan screen is budgeting-only
The Plan screen MUST be scoped to budgeting concerns only: the total budget, the
category limits, wallet members, and budget alerts. Account/preference controls
(signed-in identity and sign-out, UI language, light/dark appearance, and the
email-sync connection) MUST NOT appear on the Plan screen — they live on the
dedicated Account & Settings screen (see `theming-and-layout`).

#### Scenario: Plan omits account and preference sections
- **Given** the user opens the Plan screen
- **When** it renders
- **Then** it shows budget total, category limits, members, and alerts — and shows no language picker, appearance toggle, email-sync, or sign-out section

#### Scenario: Those controls live in Settings instead
- **Given** the user wants to change language, appearance, or disconnect email, or sign out
- **When** they open Account & Settings from the profile avatar (or web sidebar)
- **Then** those controls are available there
