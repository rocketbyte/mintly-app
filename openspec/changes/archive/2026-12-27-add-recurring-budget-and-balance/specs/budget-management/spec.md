# Budget Management — Delta

## MODIFIED Requirements

### Requirement: Budget setup screen
The app MUST expose a budget configuration screen rendering on both web and mobile. The screen MUST let the user set a total budget amount and per-category limits, and MUST show the resulting `totalBudget`, `totalSpent`, and remaining `balance`. On mobile the screen MUST be reachable as a dedicated entry in the bottom tab bar, placed last in the tab order. On web it MUST be reachable from the settings navigation. The screen MUST NOT present a "Done" / confirm action; its only navigation control MUST be a back affordance on the leading (left) side.

#### Scenario: Opening the screen on mobile
- **Given** a mobile user anywhere in the app
- **When** they tap the last item in the bottom tab bar
- **Then** the budget configuration screen is presented

### Requirement: Back navigation returns to the dashboard
The screen's back affordance MUST navigate to the dashboard route explicitly, NOT pop the navigation/browser history. This guarantees a predictable destination even when the page was opened directly or reloaded (where history is empty).

#### Scenario: Back after a hard reload
- **Given** the user reloaded the page while on the budget screen so there is no prior history entry
- **When** they tap the back affordance
- **Then** the app navigates to the dashboard rather than doing nothing or leaving the app

### Requirement: Automatic persistence
Edits MUST persist automatically — the user MUST NOT have to tap a Save button, and the screen MUST NOT show a success/"Saved" label. When a slider value or the total budget amount changes, the app MUST upsert the budget via `POST /api/budgets` and update the shared budget cache so the dashboard reflects it.

#### Scenario: Category change saves instantly
- **Given** the user drags a category slider to a new value
- **When** the drag is released
- **Then** the app upserts the budget without any further tap and without surfacing a "Saved" label

#### Scenario: Total amount edit saves
- **Given** the user types a new total budget amount
- **When** the input settles (commit/blur or after a short debounce)
- **Then** the app upserts the new total without any explicit Save action

### Requirement: Manual total caps the category sliders
The total budget is set by the user as a manual amount (the "custom" budget). That amount MUST be the maximum of every category slider, and each category slider's minimum MUST be 0. A category limit MUST NOT exceed the total budget; when the user lowers the total below an existing category value, that category value MUST be clamped down to the new total before persisting.

#### Scenario: Entered total becomes the slider max
- **Given** the user sets the total budget to $4,000
- **When** the category sliders render
- **Then** each category slider ranges from $0 to $4,000

#### Scenario: Lowering the total clamps categories
- **Given** a category limit is $1,500 and the total budget is $4,000
- **When** the user lowers the total budget to $1,000
- **Then** that category limit is clamped to $1,000 and the clamped budget is persisted

### Requirement: Load on open
The screen MUST fetch the caller's current budget when it mounts, so it opens against fresh server state. Once loaded, the controls MUST reflect the fetched budget unless the user has already started editing.

#### Scenario: Fresh data on open
- **Given** the cached budget is stale or unset at navigation time
- **When** the budget screen mounts
- **Then** it triggers a fetch of `GET /api/budgets/current` and updates its controls when the response arrives, without clobbering an in-progress edit

### Requirement: Slider-driven category limits
Each category limit MUST be adjustable with its own slider bounded by a min of 0 and a max equal to the total budget amount, with a sensible step. Each slider MUST display its current value and MUST be operable on web (pointer/keyboard) and mobile (touch). Totals and remaining figures MUST update reactively as sliders move.

#### Scenario: Dragging a category slider
- **Given** the total budget is $4,000 and Food is at $800
- **When** the user drags Food to $1,200
- **Then** the displayed Food value reads $1,200 and the autosave persists it

### Requirement: Carry-forward affordance
When the budget returned by the server is `isCarriedForward`, the screen MUST indicate the budget was carried from a prior month. Because edits autosave, any adjustment MUST persist the budget to the current month.

#### Scenario: Editing a carried-forward budget
- **Given** the current month shows a budget carried forward from last month
- **When** the user adjusts any control
- **Then** a "carried from last month" hint is shown and the autosave writes a budget row for the current month

## ADDED Requirements

### Requirement: Autosave error handling
A failed autosave MUST surface an inline error and leave the user's values intact (no revert, no silent dismissal), so the user can keep adjusting and the next committed change retries the save.

#### Scenario: Autosave fails
- **Given** the budgets API rejects an autosave request
- **When** the request fails
- **Then** an inline error is shown, the slider/total values are preserved, and a subsequent change re-attempts the save
