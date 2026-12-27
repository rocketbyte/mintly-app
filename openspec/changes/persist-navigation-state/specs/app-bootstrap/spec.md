# App Bootstrap — Delta

## ADDED Requirements

### Requirement: Return to the requested page after sign-in
When a signed-out visitor opens a protected page, the app MUST open that page after sign-in. After an explicit sign-out it MUST open the dashboard instead.

#### Scenario: Link to an insight
- **Given** a signed-out visitor who opens an insight's address
- **When** they sign in
- **Then** that insight opens

### Requirement: Saved wallet before wallet data
Data that depends on the acting wallet MUST NOT be requested until the saved wallet choice has been read, and that choice MUST be cleared on sign-out.

#### Scenario: Refresh in a shared wallet
- **Given** the user was viewing a shared wallet
- **When** they refresh
- **Then** no figures from their own wallet are requested or shown first
