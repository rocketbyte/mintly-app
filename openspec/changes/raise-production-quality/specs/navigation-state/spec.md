# Navigation State — Delta

## ADDED Requirements

### Requirement: No dead ends
Every page outside the bottom bar MUST have a visible way back that works after a refresh, from a shared link and in a new tab. It MUST lead to the previous page when there is one in the app, and to its parent otherwise.

#### Scenario: Refresh in Settings
- **Given** the user refreshes the browser in Settings
- **When** they tap Back
- **Then** Home opens

#### Scenario: Card opened from a link
- **Given** a card page opened in a new tab
- **When** the user taps Back
- **Then** the Cards screen opens

### Requirement: Browser history matches the screens
Switching between sections of the bottom bar MUST NOT build a chain of history entries, and closing a sheet with the browser's back button MUST close only the sheet.

#### Scenario: Back closes the sheet
- **Given** the filter sheet is open in Activity
- **When** the user presses the browser's back button
- **Then** the sheet closes and Activity stays open with its filters

### Requirement: Failures can be recovered
An unexpected error MUST show a page with Try again and Go home, never a blank screen, and MUST keep the navigation usable when only one page failed.

#### Scenario: A page fails to draw
- **Given** Analysis fails with an error
- **When** the user taps Go home
- **Then** Home opens and works
