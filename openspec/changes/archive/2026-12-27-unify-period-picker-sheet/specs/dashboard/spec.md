# Dashboard — Delta

## MODIFIED Requirements

### Requirement: Period picker
The dashboard MUST expose a period picker offering these presets: This week,
This month, Last month, This quarter, This year, Last 30 days, Last 90 days. Each
calendar-aligned preset (week/month/quarter/year) runs from the start of that
period through today; the trailing presets cover the last 30 and 90 days. The
selected period MUST drive all aggregate values on the screen. (A custom
date-range option is planned but deferred to a later change.)

The picker's choices MUST be presented on the application's shared bottom-sheet
surface, with the same presentation and dismissal behavior as the transaction
modals. At mobile width (native, or a browser narrower than the desktop
breakpoint) it MUST rise from the bottom as a sheet over a backdrop, dismissible
by tapping the backdrop (and, on native, by dragging/flicking it down). At
desktop width on web it MUST appear as a centered dialog. The picker MUST remain
a single shared component used by both the mobile and web dashboards.

#### Scenario: Switching from "This month" to "Last month"
- **Given** the dashboard is showing May 2026 totals
- **When** the user selects "Last month"
- **Then** within one fetch cycle the balance and recent activity show April 2026 data

#### Scenario: Picker presentation matches the form factor
- **Given** a user at mobile width (native, or a browser below the desktop breakpoint) opens the period picker
- **When** the choices appear
- **Then** they rise as a bottom sheet over a backdrop, not a centered card

- **Given** a user at desktop width on web opens the period picker
- **When** the choices appear
- **Then** they appear as a centered dialog
