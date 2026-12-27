# Theming and Layout — Delta

## ADDED Requirements

### Requirement: Transient surfaces adapt to form factor
The app's shared transient overlay surfaces MUST choose their presentation by form factor rather than by OS platform.
At mobile width, meaning on native or on a browser narrower than the desktop
breakpoint, they MUST present as a bottom sheet that rises from the bottom edge
over a backdrop. At desktop width on web they MUST present as a centered dialog.
The decision MUST use the shared breakpoint helper so it stays consistent with
the rest of the responsive layout (mobile tabs versus web sidebar).

#### Scenario: Narrow browser shows a bottom sheet
- **Given** the app is open in a browser narrower than the desktop breakpoint (the mobile tab layout is active)
- **When** any shared-sheet surface (e.g. the dashboard period picker) opens
- **Then** it rises from the bottom as a sheet over a backdrop, not a centered card in the middle of the screen

#### Scenario: Desktop web shows a centered dialog
- **Given** the app is open at desktop width on web (the sidebar layout is active)
- **When** a shared-sheet surface opens
- **Then** it appears as a centered dialog
