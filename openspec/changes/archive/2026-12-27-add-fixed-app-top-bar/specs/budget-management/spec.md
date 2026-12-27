# Budget Management — Delta

## ADDED Requirements

### Requirement: Plan tab has no redundant back affordance
The Plan (budget) screen is a top-level tab. It MUST NOT render a "Back" button:
navigation away from Plan is provided by the bottom tab bar. The screen MAY keep
a non-interactive title for context.

#### Scenario: Plan screen omits the back button
- **Given** the user is on the Plan tab
- **When** the screen renders
- **Then** no "Back" button is shown, and the user returns elsewhere by tapping another tab
