# Theming and Layout — Delta

## MODIFIED Requirements

### Requirement: Mobile navigation = bottom tabs
Mobile platforms, and the web below 1024 px, MUST use a bottom bar with Home, Activity, Spending, Cards and Assistant, each with an icon and a label. Alerts MUST be reachable from Home through a bell that shows whether there are unread ones. The profile picture on Home MUST open a menu with Alerts, Settings, the theme and Sign out.

#### Scenario: Unread alerts
- **Given** three unread alerts
- **When** Home opens
- **Then** the bell is marked, its accessible name says 3, and tapping it opens Alerts

#### Scenario: Small phone in Spanish
- **Given** a 320 px screen and the app in Spanish
- **When** the bar is shown
- **Then** Inicio, Actividad, Gastos, Tarjetas and Asistente are complete, on one line each

### Requirement: Web navigation = sidebar
From 1024 px the web MUST replace the bottom bar with a left sidebar that has the same five places, with the same names, icons and order, and Alerts and Settings at its end. The current place MUST be marked, and not only by colour.

#### Scenario: Web user is on /transactions
- **When** the sidebar is shown
- **Then** Activity is highlighted, and no other place is

#### Scenario: Web user is on the budget
- **Given** the budget is open
- **When** the sidebar is shown
- **Then** Spending is marked as the current place, and no other is

### Requirement: Adding is always at hand
Home, Activity, Spending and Cards MUST show one button to add something. It MUST ask what to add, and offer an expense, income, a card payment, a credit card and a budget, each with a short explanation. A choice that cannot be used MUST be left out. The button MUST NOT cover content that cannot be scrolled clear of it, and MUST NOT be shown to read-only members.

#### Scenario: First card
- **Given** a user who never added a card
- **When** they press Add
- **Then** they can choose Credit card, and Card payment is not offered

#### Scenario: Budget already set
- **Given** a wallet with a budget
- **When** the owner presses Add
- **Then** Budget is not offered

#### Scenario: Last row
- **Given** Activity scrolled to its end
- **Then** the last transaction can be read and tapped entirely

### Requirement: Soft and friendly look
Pages MUST be white in light mode, with one softly tinted block for the main figure of the screen. The brand colour MUST mark only actions, what is chosen, and the brand. Category colours MUST appear only in tiles, bars and charts. Red MUST mark only what is wrong, once per block at most, and MUST NOT colour ordinary expenses. The app MUST NOT use sparkles, emoji as icons, gradients or uppercase labels.

#### Scenario: Month over budget
- **Given** a month at 111% of the budget
- **When** Home opens
- **Then** the bar keeps its category colours, and one short text in red says by how much the budget was passed

#### Scenario: Ordinary expense
- **When** a list shows an expense and an income
- **Then** the expense is in the text colour with a minus sign, and the income is green with a plus sign

### Requirement: The phone has everything the desktop has
Every destination and action of the desktop web MUST be available on a phone. Each destination MUST be at most two taps away from Home.

#### Scenario: Budget from Home
- **Given** Home on a phone
- **When** the user taps Spending and then Budget
- **Then** the budget opens, with everything it has on desktop

#### Scenario: Read-only member
- **Given** a member with read-only access
- **When** they use the app on a phone
- **Then** they reach the same destinations as on desktop, without controls that would change data

### Requirement: Typography tokens
The app MUST use one typeface for text and figures, with sizes and weights from the shared tokens. Amounts MUST use figures of equal width, so that they line up in lists.

#### Scenario: Amounts in a list
- **Given** rows with 1,111.11 and 8,888.88
- **Then** both amounts have the same width

### Requirement: Theme tokens reflect brand
The brand MUST keep one hue in light and dark mode. Its tone MAY differ between them, so that each has enough contrast and none glares. The drawn logo MUST be the same in both.

#### Scenario: Filled button in dark mode
- **Given** dark mode
- **When** a filled button is shown
- **Then** its text has a contrast of at least 4.5:1

## ADDED Requirements

### Requirement: One name for each place
A place MUST have the same name and icon in the menu, in its title, in links to it and on every device, and an icon MUST have only one meaning in the app.

#### Scenario: From phone to desktop
- **Given** a user who knows Activity on the phone
- **When** they open the desktop web
- **Then** the same list is called Activity there too, with the same icon

#### Scenario: Saved address
- **Given** a link to the budget or to the analysis saved before this change
- **When** it is opened
- **Then** it opens that tab of Spending

### Requirement: Categories are told apart without colour
Wherever a colour stands for a category, the icon or the name of the category MUST be beside it or one tap away.

#### Scenario: Two similar colours
- **Given** a user who cannot tell two colours of the donut apart
- **When** they look at its legend
- **Then** each category has its icon, name and percent, and choosing one marks its slice

### Requirement: Dark mode is as careful as light mode
Dark mode MUST use its own tones for surfaces, brand and categories. Every text, icon and control MUST meet the same contrast limits in both modes, and cards MUST be distinguishable from the page.

#### Scenario: Token test
- **When** the token test runs
- **Then** it checks text, icons, tiles and controls in both modes, and fails for any pair under its limit
