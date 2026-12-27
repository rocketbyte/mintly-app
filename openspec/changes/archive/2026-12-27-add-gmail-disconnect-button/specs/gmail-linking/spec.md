# Gmail Linking — Delta

## MODIFIED Requirements

### Requirement: Unlink
The app MUST offer a self-service "Disconnect" action when a Gmail account is
actively linked, located on the Account & Settings screen. The action MUST be
shown only to the wallet owner — a read-only member MUST NOT be offered it, so a
guest can never disconnect the owner's account. The control MUST display the connected
email and MUST require an explicit confirmation before acting.

On confirmation the app MUST call `DELETE /api/gmail/unlink/me` (the server
derives the user from the auth token; no id is sent). On success the app MUST
invalidate the cached Gmail status so the UI returns to the unconnected state
(and the dashboard's "Connect Gmail" card reappears). Failures MUST surface a
retryable error and leave the connection intact.

#### Scenario: Owner disconnects their Gmail
- **Given** the wallet owner has an actively linked Gmail and opens settings
- **When** they tap "Disconnect" and confirm
- **Then** the app calls `DELETE /api/gmail/unlink/me`, the status flips to unconnected, and the dashboard shows the "Connect Gmail" card again

#### Scenario: Confirmation is required
- **Given** the disconnect control is visible
- **When** the user taps "Disconnect" and cancels the confirmation
- **Then** no request is sent and the account stays connected

#### Scenario: Guests don't see the control
- **Given** a read-only member is viewing a shared wallet's settings
- **When** the settings screen renders
- **Then** no Gmail disconnect control is shown
