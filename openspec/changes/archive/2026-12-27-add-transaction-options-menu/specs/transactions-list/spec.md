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
3. **Delete** — MUST require a confirmation step (dialog or equivalent). On
   confirmation the row MUST be removed via the API and from the visible list,
   and balance/budget totals on other screens MUST refresh on next view.

The category picker MUST source its options from the backend's supported-category
list, falling back to the client's local canonical category map when that list
has not loaded. Type and category changes MUST be applied optimistically and
rolled back if the API call fails.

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
