# Transactions List — Delta

## MODIFIED Requirements

### Requirement: Delete with confirmation
Each transaction row MUST expose a single inline "more options" (⋮) control in
place of a standalone delete button. Activating it MUST open a menu offering, in
this order:

1. **Mark as income / Mark as expense** — a single toggle whose label reflects
   the row's current direction (shown as "Mark as income" when the row is
   currently an expense, and "Mark as expense" when it is currently income).
   Selecting it MUST patch the transaction's `transactionType` (`credit` for
   income, `debit` for expense) via the API and update the visible row in place.
2. **Change category** — MUST open a picker of supported categories and, on
   selection, patch the transaction's `category` via the API and update the
   visible row in place.
3. **Add comment / Edit comment** — MUST open an inline text editor pre-filled
   with the transaction's existing comment (its `note`). The label MUST read
   "Add comment" when there is no comment yet and "Edit comment" when one exists.
   Saving MUST patch the transaction's `note` via the API and update the row in
   place. Re-opening the option MUST show the previously saved comment so it can
   be read or amended; clearing the text and saving MUST remove the comment.
4. **Delete** — MUST require a confirmation step (dialog or equivalent). On
   confirmation the row MUST be removed via the API and from the visible list,
   and balance/budget totals on other screens MUST refresh on next view.

The category picker MUST source its options from the backend's supported-category
list, falling back to the client's local canonical category map when that list
has not loaded. Type, category, and comment changes MUST be applied optimistically
and rolled back if the API call fails.

#### Scenario: User adds a comment to a transaction
- **Given** a transaction with no comment
- **When** the user opens the row's ⋮ menu, taps "Add comment", types text, and saves
- **Then** the comment is persisted via `PATCH /transactions/:id` with `{ note }` and the row's data updates in place

#### Scenario: User re-opens to read and amend an existing comment
- **Given** a transaction that already has a comment
- **When** the user opens the ⋮ menu (the option now reads "Edit comment") and taps it
- **Then** the editor opens pre-filled with the previously saved comment, which the user can amend and save, or clear and save to remove it

#### Scenario: User re-categorizes from the options menu
- **Given** a transaction shown under "Other"
- **When** the user opens the row's ⋮ menu, taps "Change category", and picks "Subscriptions"
- **Then** the row updates to Subscriptions in place and the change is persisted via `PATCH /transactions/:id`

#### Scenario: User flips an expense to income
- **Given** a row currently rendered as an expense (negative amount)
- **When** the user opens the ⋮ menu and taps "Mark as income"
- **Then** the row re-renders as income and `PATCH /transactions/:id` is called with `{ transactionType: "credit" }`

#### Scenario: Delete still confirms
- **Given** any transaction row
- **When** the user opens the ⋮ menu and taps "Delete"
- **Then** a confirmation step is shown, and only on confirmation is the row removed via the API and from the list
