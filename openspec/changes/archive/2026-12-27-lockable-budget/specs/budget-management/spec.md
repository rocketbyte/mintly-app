# Budget Management — Delta

## ADDED Requirements

### Requirement: Lock budget switch
The Total Budget card MUST include a lock switch on the right side near the amount that, when on, makes the budget read-only.
While locked, the total cap field MUST be non-editable and every category slider
MUST be disabled, so neither the cap nor any category limit can be changed. The
lock state MUST be persisted on the budget (surviving reloads and other devices)
and MUST be reflected when the screen loads. Toggling the switch MUST save
immediately, and the switch itself MUST remain interactive while locked so the
user can unlock.

#### Scenario: Locking freezes the controls
- **Given** the budget screen with a set total and category limits
- **When** the user turns on the lock switch
- **Then** the total field becomes read-only and the category sliders are disabled

#### Scenario: Lock persists across reloads
- **Given** the budget was locked
- **When** the user reloads the app and reopens the budget screen
- **Then** the lock switch is on and the controls are still frozen

#### Scenario: Unlocking restores editing
- **Given** a locked budget
- **When** the user turns the switch off
- **Then** the total field and sliders become editable again
