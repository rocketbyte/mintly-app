# Theming and Layout — Delta

## MODIFIED Requirements

### Requirement: Mobile navigation = bottom tabs
Mobile platforms, and the web below 1024 px, MUST use a bottom bar with Home, Activity, Cards, Plan and Kualtico, each with an icon and a label. Alerts MUST be reachable from Home through a bell that shows the unread count. The profile picture on Home MUST open a menu with Analysis, Alerts, Settings, the theme and Sign out.

#### Scenario: Unread alerts
- **Given** three unread alerts
- **When** Home opens
- **Then** the bell shows 3, and tapping it opens Alerts

#### Scenario: Cards from anywhere
- **Given** a phone showing Activity
- **When** the user taps Cards in the bar
- **Then** Cards opens with its entry marked as the current one

#### Scenario: Small phone in Spanish
- **Given** a 320 px screen and the app in Spanish
- **When** the bar is shown
- **Then** its five labels are complete, on one line each

## ADDED Requirements

### Requirement: The phone has everything the desktop has
Every destination and action of the desktop web MUST be available on a phone. Each destination MUST be at most two taps away from Home.

#### Scenario: Analysis from the menu
- **Given** Home on a phone
- **When** the user taps the profile picture and then Analysis
- **Then** Analysis opens, and Back returns to Home

#### Scenario: Read-only member
- **Given** a member with read-only access
- **When** they use the app on a phone
- **Then** they reach the same destinations as on desktop, without controls that would change data

### Requirement: Adding is always at hand
On a phone, Home, Activity and Cards MUST show one button to add a transaction. It MUST NOT cover content that cannot be scrolled clear of it, and MUST NOT be shown to read-only members.

#### Scenario: Last row
- **Given** Activity scrolled to its end
- **Then** the last transaction can be read and tapped entirely

### Requirement: Soft and friendly look
Screens MUST use mint surfaces, rounded cards, and the category colours in tiles, bars and charts. Red MUST mark only what is wrong, once per block at most, and MUST NOT colour ordinary expenses. The app MUST NOT use sparkles, emoji as icons, gradients or uppercase labels.

#### Scenario: Month over budget
- **Given** a month at 111% of the budget
- **When** Home opens
- **Then** the bar keeps its category colours, and one short text in red says by how much the budget was passed

#### Scenario: Ordinary expense
- **When** a list shows an expense and an income
- **Then** the expense is in the text colour with a minus sign, and the income is green with a plus sign
