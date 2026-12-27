# Budget Management — Delta

## ADDED Requirements

### Requirement: Plan tab with Members & sharing
The Budget tab MUST be renamed **Plan** (tab title; budget remains its
first section). In the user's own wallet the Plan tab MUST include a
**Members & sharing** section with:

- an invite field accepting an email address; submitting calls
  `POST /api/tenants/me/members` and on success the new member appears in
  the list (auto-accepted for now). A 404 MUST surface a friendly "no
  account with that email — ask them to sign up first" message.
- the member list (`GET /api/tenants/me/members`) showing each member's
  email/name with a `Member` chip and a remove action with confirmation
  (`DELETE /api/tenants/me/members/:userId`). The owner row shows an
  `Owner` chip and no remove action.
- a **"Show budget values to members"** toggle, default on, persisted via
  `PATCH /api/tenants/me { showBudgetToMembers }`.

In member context the Plan tab MUST hide the Members & sharing section and
render the budget section read-only (no editable inputs or sliders),
masked per the wallet-sharing capability when `budgetHidden`.

#### Scenario: Inviting a family member
- **Given** I open Plan in my own wallet
- **When** I enter "sarah@gmail.com" and tap invite
- **Then** Sarah appears in the member list with a Member chip and can now switch into my wallet

#### Scenario: Hiding budget values
- **Given** the toggle is on by default
- **When** I switch "Show budget values to members" off
- **Then** members viewing my wallet see masked budget values while balances and progress bars remain
