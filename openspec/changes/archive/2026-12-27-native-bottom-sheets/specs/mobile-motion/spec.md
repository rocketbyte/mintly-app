# Mobile Motion — Delta

## ADDED Requirements

### Requirement: Transient surfaces are bottom sheets on mobile
Transient surfaces (option menus, pickers, short editors) MUST be presented as bottom sheets rather than centered dialogs on mobile platforms (iOS/Android). A bottom sheet MUST slide up from the bottom edge with a spring animation, MUST dim the content behind it with a backdrop whose opacity animates together with the sheet, and MUST show a drag handle at the top. Tapping the backdrop MUST dismiss it. The app MUST provide a single reusable bottom-sheet component that owns this behavior so surfaces adopt it consistently.

#### Scenario: A menu opens as a bottom sheet on mobile
- **Given** a mobile user triggers a transient surface (e.g. a row's options menu)
- **When** it opens
- **Then** it slides up from the bottom with a spring, the backdrop fades in with it, and a drag handle is visible at the top

#### Scenario: Tapping the backdrop dismisses the sheet
- **Given** an open bottom sheet
- **When** the user taps the dimmed area outside the sheet
- **Then** the sheet animates back down and closes

### Requirement: Drag-to-dismiss with haptic
A bottom sheet MUST be dismissible by dragging it down: while dragging, the sheet
MUST follow the finger, and on release past a distance or velocity threshold it
MUST animate the rest of the way down and close, otherwise it MUST spring back to
open. Opening a sheet MUST trigger a light haptic on mobile. The sheet MUST rise
above the on-screen keyboard when it contains a text field.

#### Scenario: Flicking the sheet down closes it
- **Given** an open bottom sheet
- **When** the user drags it down past the threshold (or flicks it) and releases
- **Then** it animates down and closes

#### Scenario: A small drag snaps back
- **Given** an open bottom sheet
- **When** the user drags it down only slightly and releases
- **Then** it springs back to the open position and stays open

#### Scenario: Editing text in a sheet
- **Given** a bottom sheet containing a text input
- **When** the keyboard appears
- **Then** the sheet rises so the input and its actions stay visible

### Requirement: In-sheet steps animate
The incoming step MUST animate in (fade/slide) rather than swapping instantly when a sheet's content changes between steps (e.g. a menu's main list → category picker → comment editor), so multi-step surfaces feel continuous.

#### Scenario: Moving to a sub-step animates
- **Given** an open menu sheet on its main step
- **When** the user taps an option that opens a sub-step (e.g. "Change category")
- **Then** the sub-step's content animates in rather than appearing instantly

### Requirement: Web keeps centered dialogs
On web, transient surfaces MUST keep the centered dialog presentation (fade in,
centered, tap-outside to close) and MUST NOT use the drag gesture or haptics. The
reusable component MUST degrade to this on web without error.

#### Scenario: Web renders a centered dialog
- **Given** the app running on web
- **When** a transient surface opens
- **Then** it appears as a centered dialog with a fade, dismissible by tapping outside, with no drag handle or gesture
