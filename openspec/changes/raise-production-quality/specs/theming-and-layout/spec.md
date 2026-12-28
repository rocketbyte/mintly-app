# Theming and Layout — Delta

## MODIFIED Requirements

### Requirement: Mobile navigation = bottom tabs
Mobile platforms, and the web below 1024 px, MUST use a bottom bar with Home, Activity, Add, Plan and Assistant, each with an icon and a label. Alerts MUST be reachable from Home through a bell that shows the unread count.

#### Scenario: Unread alerts
- **Given** three unread alerts
- **When** Home opens
- **Then** the bell shows 3, and tapping it opens Alerts

## ADDED Requirements

### Requirement: Fits any phone
Below 1024 px every screen MUST fit its width from 320 px up, respect the safe areas, and keep its main action reachable while the keyboard is open. Nothing may be cut, overlap or scroll sideways, except a row of chips.

#### Scenario: Small phone with large values
- **Given** a 320 px screen and an amount of 1,234,567,890.12
- **When** any screen with that amount opens
- **Then** the whole amount is readable, on one line

#### Scenario: Large text
- **Given** a text size of 200%
- **When** any screen opens
- **Then** content grows downwards and every action remains usable

### Requirement: Readable and easy to touch
Text MUST be at least 12 px with a contrast of 4.5:1, or 3:1 from 24 px. Touch areas MUST be at least 44 by 44 px. A state MUST NOT be shown by colour alone.

#### Scenario: Colour check
- **When** the token test runs
- **Then** it fails for any text and background pair under its limit, in either theme

### Requirement: Every screen has every state
Each screen that loads data MUST show a skeleton while loading, an explanation with a next step when empty, and a message with Try again on failure. It MUST NOT show "no results" while loading or after an error.

#### Scenario: Activity without connection
- **Given** the request fails
- **When** Activity opens
- **Then** it says the transactions could not be loaded and offers to try again

### Requirement: One visual system
Colours, spaces, text sizes and icons MUST come from the shared tokens and primitives. Emoji and text symbols MUST NOT be used as icons.

#### Scenario: New hand-written colour
- **When** a component contains a colour that is not a token
- **Then** the lint check fails
