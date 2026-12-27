# Theming and Layout — Delta

## MODIFIED Requirements

### Requirement: Theme tokens reflect brand
The brand palette MUST be the Mintly soft-mint system: a mint-tinted off-white
background (`#F6F8F7` light / `#0B1210` dark), white/deep-green cards, deep
pine ink, and a single emerald accent (`#0C8A62`) that remains consistent
across light and dark modes (visual difference is only in surrounding
surfaces). Semantic colors MUST be distinct from the accent: soft green for
positive/income, soft rose for negative/expense/destructive, calm amber for
warnings, and blue for informational states. Category presentation colors MUST
be pastel-soft, mutually distinguishable, and each MUST provide a matching
light tint for badge/surface use. The marketing copy on auth/onboarding
screens MUST use the brand palette.

#### Scenario: Accent is identical across modes
- **Given** any screen rendered in light mode and again in dark mode
- **When** an accent-colored element (link, active tab, primary button) paints
- **Then** it uses the same emerald accent hex in both modes

#### Scenario: Warning is not the brand color
- **Given** a budget banner or spending-pace stat in a warning state
- **When** it renders
- **Then** it uses the amber warning token, visually distinct from the emerald accent and the rose negative

## MODIFIED Requirements (navigation)

### Requirement: Mobile navigation = bottom tabs
Mobile platforms (iOS, Android) MUST use a bottom tab bar with at least:
Dashboard, Transactions, Chat, Alerts. The bar MUST use the minimal text
style from the mint redesign: no icons — each tab is its label set in the
semibold face; the active tab is marked by a leading accent dot and
accent-colored label (accentLight in dark mode for contrast); inactive labels
are ink at half opacity. The bar sits on the translucent glass surface with no
top border and MUST respect the bottom safe-area inset. The alerts tab MUST
render an unread-count badge.

#### Scenario: Active tab indication
- **Given** the user is on the Home tab
- **When** the tab bar renders
- **Then** "Home" shows a leading accent dot and accent label while the other tabs render as half-opacity ink labels with no dot or icon

#### Scenario: Unread alerts badge without icons
- **Given** two unread alerts
- **When** the tab bar renders
- **Then** a count badge in the negative color sits at the top-right of the "Alerts" label

## ADDED Requirements

### Requirement: Primary actions carry the brand accent
Primary action controls — the auth submit button, sheet confirm/save buttons,
the add-transaction FAB, and the user's own chat bubbles — MUST use the emerald
accent as their background with white foreground, in both modes. Ink-on-card
(neutral dark) buttons are reserved for secondary emphasis. Destructive actions
MUST use the negative token, never the accent.

#### Scenario: Confirming a sheet action
- **Given** a bottom sheet with a save/confirm button (add transaction, comment, convert)
- **When** the button renders enabled
- **Then** its background is the emerald accent with white label in both light and dark mode

#### Scenario: Sending a chat message
- **Given** the Mintly chat thread
- **When** the user's own message bubble renders
- **Then** it is accent-colored with white text, while assistant bubbles stay on the card surface

### Requirement: Money direction is color-coded
Wherever a signed transaction amount renders in a list or summary row
(dashboard recent activity, transactions list, chat receipts), income MUST use
the positive green token and expenses the negative rose token, set in the
monospace numeric face with an explicit +/− sign. Category tiles MUST render
the category's pastel tint in light mode and the category color at low alpha in
dark mode so tiles sit softly on dark cards.

#### Scenario: Scanning recent activity
- **Given** the dashboard's recent-transactions card with a purchase and a deposit
- **When** the rows render
- **Then** the purchase amount is rose with a − sign and the deposit is green with a + sign, both in the monospace face

#### Scenario: Category tile in dark mode
- **Given** any category tile (transaction row, filter pill, budget row) in dark mode
- **When** it renders
- **Then** its background is the category color at low opacity, not the light pastel tint

### Requirement: Complete semantic token surface
The theme hook MUST expose, for both modes, tokens for: background, card,
ink, muted text, hairline, accent, soft accent surface (`accentTint`), inset
field surface (`field`), progress/track background (`track`), positive,
negative, warning, and info. Screens and components MUST consume these tokens
(or `Colors.*` constants for mode-independent values) rather than writing
mode-conditional hex literals inline. New code introducing an inline palette
hex outside `constants/` is a violation.

#### Scenario: Inset surfaces come from the token
- **Given** a search bar, input field, or selected list row needing an inset background
- **When** the component styles it
- **Then** it uses the theme's `field` token instead of an inline `isDark ? <hex> : <hex>` expression

#### Scenario: Progress tracks come from the token
- **Given** a progress bar, slider, or stacked budget bar needing an empty-track background
- **When** the component styles it
- **Then** it uses the theme's `track` token in both light and dark modes
