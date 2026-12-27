# Sender Management — Delta

## ADDED Requirements

### Requirement: Bank-senders section in Settings
Settings MUST include a "Bank senders" section that lists the tenant's watched
senders from `GET /api/senders`, each row showing the normalized value and a
visual hint of its kind (address vs domain). The section MUST explain, in plain
language, that only email from these senders is analyzed for transactions.
Entries MUST be removable (with the row disappearing on success), and a text
input MUST allow adding a new sender (email address or domain), submitting via
`POST /api/senders` and appending the created entry to the list. Invalid input
rejected by the API MUST surface an inline error without clearing the field.
All strings MUST be localized (en/es).

#### Scenario: Existing user sees the backfilled list
- **Given** a user whose watchlist was populated by the backend backfill
- **When** they open Settings
- **Then** the Bank senders section lists those entries without any prior action in the app

#### Scenario: User adds a domain
- **Given** the Bank senders section
- **When** the user types `bancopopular.com.do` and submits
- **Then** the entry appears in the list and future bank emails from that domain are analyzed

#### Scenario: User removes a sender
- **Given** a list with an entry the user no longer wants
- **When** they tap the entry's remove control and the API call succeeds
- **Then** the entry disappears from the list

### Requirement: Empty-list warning
When the watchlist is empty, the section MUST display a prominent warning state
explaining that no emails are being analyzed until a sender is added. The
warning MUST NOT appear when at least one entry exists.

#### Scenario: Empty list warns the user
- **Given** a tenant with no watched senders and a linked Gmail account
- **When** they open Settings
- **Then** the Bank senders section shows the warning that transaction detection is paused

### Requirement: Writes are owner-only
In a shared-wallet member context the section MUST be read-only: the add input
and remove controls MUST NOT be offered (the backend also rejects member writes
with HTTP 403).

#### Scenario: Member views but cannot edit
- **Given** a read-only member viewing a shared wallet
- **When** they open Settings
- **Then** they can see the wallet's senders but no add or remove controls
