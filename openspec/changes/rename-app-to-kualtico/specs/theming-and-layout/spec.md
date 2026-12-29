# Theming and Layout — Delta

## ADDED Requirements

### Requirement: The app is called Kualtico
Every screen, page title and message MUST call the app and its assistant Kualtico, in every language. The former name MUST NOT be shown.

#### Scenario: Page title
- **Given** the web app in Spanish
- **When** the user opens Activity
- **Then** the browser tab says "Actividad · Kualtico"

#### Scenario: Someone who already used the app
- **Given** a user who had chosen dark mode and Spanish before the change of name
- **When** they open the new version
- **Then** they are still signed in, in dark mode and in Spanish
