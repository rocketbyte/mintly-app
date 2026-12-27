# Transactions List — Delta

## MODIFIED Requirements

### Requirement: Delete with confirmation
Each transaction row MUST expose a single inline "more options" (⋮) control in
place of a standalone delete button. On mobile, activating it MUST open the menu
as a **bottom sheet** (slide-up, drag-to-dismiss, animated backdrop, drag handle,
light haptic on open); on web it MUST open as a centered dialog. The menu MUST
offer, in this order:

1. **Mark as income / Mark as expense** — a single toggle whose label reflects
   the row's current direction. Selecting it MUST patch the transaction's
   `transactionType` (`credit` for income, `debit` for expense) via the API and
   update the visible row in place.
2. **Change category** — MUST open a picker of supported categories and, on
   selection, patch the transaction's `category` via the API and update the row in
   place.
3. **Add comment / Edit comment** — MUST open an inline editor pre-filled with the
   transaction's existing comment (`note`); the label reads "Add comment" when
   none exists and "Edit comment" otherwise. Saving MUST patch `note` via the API
   and update the row in place; re-opening MUST show the saved comment; clearing
   and saving MUST remove it.
4. **Delete** — MUST require a confirmation step. On confirmation the row MUST be
   removed via the API and from the visible list, and balance/budget totals on
   other screens MUST refresh on next view.

The category picker MUST source its options from the backend's supported-category
list, falling back to the client's local canonical category map when that list has
not loaded. Type, category, and comment changes MUST be applied optimistically and
rolled back if the API call fails. Presenting the menu as a bottom sheet on mobile
MUST NOT change any of these options or their behaviors.

#### Scenario: Options menu opens as a bottom sheet on mobile
- **Given** a mobile user viewing the transactions list
- **When** they tap a row's ⋮ control
- **Then** the options menu slides up from the bottom as a sheet with a drag handle, and can be flicked down to dismiss

#### Scenario: User adds a comment to a transaction
- **Given** a transaction with no comment
- **When** the user opens the ⋮ sheet, taps "Add comment", types text, and saves
- **Then** the comment is persisted via `PATCH /transactions/:id` with `{ note }` and the row's data updates in place

#### Scenario: User flips an expense to income
- **Given** a row currently rendered as an expense (negative amount)
- **When** the user opens the ⋮ sheet and taps "Mark as income"
- **Then** the row re-renders as income and `PATCH /transactions/:id` is called with `{ transactionType: "credit" }`

#### Scenario: Delete still confirms
- **Given** any transaction row
- **When** the user opens the ⋮ sheet and taps "Delete"
- **Then** a confirmation step is shown, and only on confirmation is the row removed via the API and from the list
