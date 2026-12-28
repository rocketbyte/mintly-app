# Navigation State — Delta

## MODIFIED Requirements

### Requirement: Every address loads its own page
Opening or refreshing any valid address MUST load that page's own document. An unknown address MUST show a page that says so and offers to go Home. An address that has moved MUST lead to the new one.

#### Scenario: Refresh on an insight
- **Given** an insight's address
- **When** it is refreshed on the hosted app
- **Then** the insight opens without showing the dashboard first

#### Scenario: Unknown address
- **When** the user opens an address that does not exist
- **Then** a page says there is nothing there, and Go home opens Home

#### Scenario: Old link to a card
- **When** the user opens `/cards?card=<id>`
- **Then** that card's page opens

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

#### Scenario: Back from a sheet that replaced another
- **Given** a transaction open in Activity, and Edit tapped
- **When** the user presses the browser's back button
- **Then** the edit form closes and Activity stays open

### Requirement: Failures can be recovered
An unexpected error MUST show a page with Try again and Go home, never a blank screen, and MUST keep the navigation usable when only one page failed.

#### Scenario: A page fails to draw
- **Given** Analysis fails with an error
- **When** the user taps Go home
- **Then** Home opens and works
