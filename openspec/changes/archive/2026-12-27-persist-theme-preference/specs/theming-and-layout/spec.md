# Theming and Layout — Delta

## MODIFIED Requirements

### Requirement: Initial theme from stored preference
On startup the app MUST resolve the theme from the authenticated user's stored
`theme` preference (returned by `/me`): `dark` renders dark, `light` renders
light, and an absent preference MUST render light (the dark switch defaults to
off). The OS color scheme MUST NOT override a stored preference. A user override
via the in-app toggle MUST take effect immediately on all rendered screens.

#### Scenario: Returning user with dark stored
- **Given** a user whose account `theme` preference is `dark`
- **When** the app finishes loading `/me`
- **Then** the entire app renders in dark mode

#### Scenario: No stored preference
- **Given** a user whose `/me` response has no `theme` field
- **When** the app renders
- **Then** the app is in light mode and the theme toggle shows dark as off

### Requirement: Theme toggle
The app MUST expose a manual theme toggle reachable from the settings menu on
mobile and the sidebar on web. The toggle MUST flip the entire app between light
and dark in a single frame; partial application is forbidden. Flipping the toggle
MUST persist the new value to the account via `PATCH /me` so the choice survives
restarts and follows the user across devices. The visual change MUST apply
immediately (optimistically) without waiting for the request to complete.

#### Scenario: User toggles dark from the sidebar
- **Given** the app is in light mode on web
- **When** the user taps the theme toggle in the sidebar
- **Then** the sidebar, main content, modals, and all open menus repaint in dark within one frame
- **And** the new value is sent to `PATCH /me` so a later launch starts in dark
