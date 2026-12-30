# Theming and Layout — Delta

## MODIFIED Requirements

### Requirement: Soft and friendly look
Surfaces MUST be neutral, with one strong block for the main figure of the screen. The brand colour MUST mark only the logo, the main action, the current place and what is switched on. What the assistant writes MUST have its own colour. Category colours MUST appear only in tiles, bars and charts. Red MUST mark only what is wrong, once per block at most. The app MUST NOT use sparkles, emoji as icons or uppercase labels, nor gradients outside a drawn card, its colour sliders and the light that crosses a placeholder.

#### Scenario: Home
- **When** Home opens
- **Then** only the main block, the main action, the logo and the icon of the current place have the brand colour

#### Scenario: Month over budget
- **Given** a month at 111% of the budget
- **When** Home opens
- **Then** the bar keeps its category colours, and one short text says by how much the budget was passed, readable on the main block

#### Scenario: Ordinary expense
- **When** a list shows an expense and an income
- **Then** the expense is in the text colour with a minus sign, and the income is green with a plus sign

### Requirement: Theme tokens reflect brand
The brand MUST keep one hue in light and dark mode. Its tone MAY differ between them, so that each has enough contrast and none glares. In light mode cards MUST stand out by depth, and in dark mode by a lighter surface and a fine line. The drawn logo MUST be the same in both.

#### Scenario: Filled button in dark mode
- **Given** dark mode
- **When** a filled button is shown
- **Then** its text has a contrast of at least 4.5:1

#### Scenario: Card on the page
- **When** the same card is seen in light and in dark mode
- **Then** in both its edges can be told apart from the page

## ADDED Requirements

### Requirement: The app is called Billete
Every screen, page title and message MUST call the app Billete, in every language, and MUST NOT show a former name.

#### Scenario: Page title
- **Given** the web app in Spanish
- **When** the user opens Activity
- **Then** the browser tab says "Actividad · Billete"

#### Scenario: Someone who already used the app
- **Given** a user who had chosen dark mode and Spanish before the change of name
- **When** they open the new version
- **Then** they are still signed in, in dark mode and in Spanish

### Requirement: One family of components
Buttons, fields, tabs, menus, panels and cards MUST share shape, spacing and states in the whole app. Everything that can be pressed MUST show when it is pressed, focused, busy and disabled, and on the web when the pointer is over it.

#### Scenario: Keyboard
- **Given** the web app
- **When** the user moves with the Tab key
- **Then** the focused control has a visible ring, on any surface and in both themes

### Requirement: Details open beside the page
From 1024 px, a detail or a form MUST open in a panel at the side, with the page still behind it. Below that width it MUST open in a sheet from the bottom that can be dragged down to close. Confirming something that cannot be undone MUST be a dialog. Back and Escape MUST close all of them, and unsaved changes MUST ask first.

#### Scenario: Transaction on a computer
- **Given** Activity scrolled halfway
- **When** the user opens a transaction and closes it with Escape
- **Then** it opened at the side, and the list is where it was, with the focus on that transaction

#### Scenario: Same transaction on a phone
- **When** the user opens it on a phone
- **Then** the same content rises from the bottom, and dragging it down closes it

### Requirement: Changing place is soft
Changing place or tab MUST move or fade softly in at most 250 ms, MUST NOT delay the first touch on the new page, and MUST change at once for a user who prefers reduced motion.

#### Scenario: Two quick taps
- **When** the user taps Spending and, before it has finished entering, Cards
- **Then** Cards opens, and no page is left halfway

#### Scenario: Reduced motion
- **Given** a device set to reduce motion
- **When** the user changes place
- **Then** the new page appears without sliding or fading

### Requirement: Amounts are written in one way
Every amount MUST have the same currency sign, separators and decimals for its currency, also in suggestions, notes and answers of the assistant.

#### Scenario: Suggestion
- **Given** a daily report with 2,503 spent
- **When** it is shown on Home
- **Then** it reads RD$2,503.00, like the rest of the screen

## REMOVED Requirements

### Requirement: The app is called Kualtico
Reason: the app is now called Billete.
