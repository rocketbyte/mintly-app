# Wallet Sharing — Spec (new capability)

## Purpose
Let a user move between their own wallet and wallets shared with them,
with an unmistakably read-only experience in someone else's wallet and
respect for the owner's budget-visibility choice.

## ADDED Requirements

### Requirement: Wallet switcher
The active wallet MUST be shown as a pill on every surface — the native
app, mobile web, and desktop web — so the user always knows whose data
they are viewing. On native and mobile web it appears in the dashboard
header; on desktop web it appears in the persistent left sidebar (under
the logo), so it is reachable from every tab. The pill MUST display the
active wallet's name ("My Wallet", or "<Owner>'s Wallet" in member
context).

When the user has more than one wallet the pill MUST be interactive:
tapping it opens a bottom sheet listing every wallet from
`GET /api/me/wallets` — own wallet first — each row showing the wallet
name and a role chip (`Owner` / `Member`), with the active one marked.
Selecting a row MUST switch the acting wallet, persist the choice across
app restarts, and reset all server-state caches so no data from the
previous wallet is shown. When the user has exactly one wallet the pill
MUST still render (showing "My Wallet") but MAY be non-interactive (no
picker, no chevron).

#### Scenario: Switching to a shared wallet
- **Given** Sarah invited me and I open the switcher
- **When** I select "Sarah's Wallet"
- **Then** every screen reloads with Sarah's data and the header pill reads "Sarah's Wallet"

#### Scenario: Visible on desktop web
- **Given** I am a member of more than one wallet
- **When** I open the app in a desktop browser
- **Then** the wallet switcher is rendered in the left sidebar and opens the picker when clicked

#### Scenario: Single wallet shows a non-interactive pill
- **Given** I have no memberships
- **When** I look at the dashboard
- **Then** a "My Wallet" pill is shown without a chevron and tapping it does nothing

### Requirement: Read-only member mode
In member context the app MUST send `X-Wallet-Id` on every API request and
MUST present a read-only experience: a persistent banner ("Viewing
<Owner>'s Wallet — read only") and no reachable mutating affordance. At
minimum: the add-transaction FAB is hidden; transaction actions
(delete/edit/comment/fixed/recurrent) are unavailable; budget values and
category sliders are not editable; the Gmail link card, analysis
regenerate, and chat input are hidden or disabled. If any request in
member context returns 404 for the wallet (membership revoked), the app
MUST fall back to the own wallet and inform the user.

#### Scenario: No delete in a shared wallet
- **Given** I am viewing Sarah's wallet
- **When** I long-press / open options on one of her transactions
- **Then** no destructive or mutating action is offered

#### Scenario: Revoked mid-session
- **Given** Sarah removes me while I'm viewing her wallet
- **When** the next API call returns HTTP 404 for the wallet
- **Then** the app switches me back to My Wallet and shows a notice

### Requirement: Masked budget rendering
The app MUST render a masked placeholder (e.g. three dots) in place of any
configured budget amount whenever the active wallet reports
`budgetHidden: true` (member context with `showBudgetToMembers` off), while still
showing balances, spent amounts, and progress bars driven by the
backend-provided `progressPercent` / `status`. The app MUST NOT derive or
display the hidden budget value from any other field.

#### Scenario: Progress without the number
- **Given** Sarah hides budget values and I view her Plan tab
- **When** the budget section renders
- **Then** I see "•••" for the budget cap, her real spent total, and a correctly filled progress bar
