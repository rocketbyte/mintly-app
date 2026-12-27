# Dashboard — Delta

## ADDED Requirements

### Requirement: Tappable spend-stat explanations
The "Spent this period" card MUST make each of its Projected, Daily avg, and Fixed
stats tappable, each carrying a visible information affordance (an info icon).
Tapping a stat MUST open the shared information bottom-sheet (the same modal used
for transaction-option explanations) presenting, in plain financial-advisor
language: what the figure represents, how it is calculated (including the
formula), and how to use it. The explanations MUST be dismissible and MUST be
distinct per stat. Unlike the one-time transaction-option explanations, these
MUST be available every time the stat is tapped (they are reference, not
onboarding).

#### Scenario: User taps the Daily avg stat
- **Given** the "Spent this period" card is visible
- **When** the user taps the Daily avg stat
- **Then** the info sheet opens explaining the daily-average figure, its formula (variable spend ÷ days elapsed), and what its colour means

#### Scenario: User taps the Projected stat
- **Given** the card is visible
- **When** the user taps the Projected stat
- **Then** the info sheet explains the projection and its formula (daily average × days in month, plus fixed expenses)

#### Scenario: User taps the Fixed stat
- **Given** the card is visible
- **When** the user taps the Fixed stat
- **Then** the info sheet explains what fixed expenses are and how the total is derived
