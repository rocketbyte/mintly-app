# Dashboard — Delta

## ADDED Requirements

### Requirement: Mobile period selector placement
On the mobile dashboard the period selector MUST be the header's period label itself rather than a separate chip.
The header's long period label (e.g. "April 2026") MUST be the tappable trigger,
carrying a chevron affordance to signal it opens a menu, and tapping it MUST open
the period picker. The mobile header MUST NOT render a separate period chip in
addition to this label. Selecting a period MUST update the same label in place.

#### Scenario: The header label opens the picker
- **Given** a user on the mobile dashboard
- **When** they tap the period label in the header (e.g. "April 2026")
- **Then** the period picker opens

#### Scenario: No duplicate period control
- **Given** the mobile dashboard header
- **When** it renders
- **Then** the period appears once — as the tappable header label — with no separate chip beneath it

#### Scenario: Selecting a period updates the header label
- **Given** the period picker is open on mobile
- **When** the user selects "Last month"
- **Then** the picker closes and the header label updates to reflect the new period
