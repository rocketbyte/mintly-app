# Transactions List — Delta

## ADDED Requirements

### Requirement: Add-transaction button sits near the bottom
The Add-transaction FAB MUST be positioned near the bottom edge of the screen, just above the bottom tab bar with only a small clearance, so it reads as anchored to the bottom-right corner rather than floating mid-screen.
It MUST still clear the tab bar and MUST NOT overlap it or the list's content in a
way that blocks interaction.

#### Scenario: FAB is anchored to the bottom
- **Given** the transactions screen on mobile
- **When** it renders
- **Then** the Add FAB sits just above the tab bar in the bottom-right corner, not floating with a large gap above it

#### Scenario: FAB never overlaps the tab bar
- **Given** the FAB is shown
- **When** the user taps the bottom tab bar
- **Then** the tab bar remains fully usable — the FAB does not cover it
