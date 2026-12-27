# Onboarding — Delta

## ADDED Requirements

### Requirement: Bank-senders step
The onboarding flow MUST include a bank-senders step, positioned after the
email-connect step, that explains that only email from listed senders is
analyzed and lets the user add one or more bank sender addresses or domains.
Each submitted value MUST be saved immediately via `POST /api/senders` with
`source: "onboarding"` and shown as an added chip/row within the step; invalid
values MUST show an inline error. The step MUST remain skippable (consistent
with the flow-wide skip requirement), and its copy MUST make clear that
skipping means no transactions are detected until senders are added in
Settings. All strings MUST be localized (en/es).

#### Scenario: New user adds their bank during onboarding
- **Given** a new user on the bank-senders step
- **When** they enter `alertas@bancopopular.com.do` and tap add
- **Then** the sender is saved to their watchlist and shown in the step, and they can continue

#### Scenario: Skipping the step
- **Given** a new user on the bank-senders step
- **When** they tap Skip (or Continue without adding anything)
- **Then** onboarding proceeds normally and the Settings section later shows the empty-list warning

## MODIFIED Requirements

### Requirement: Multi-step structure
The flow MUST consist of at least five steps covering: (1) what Mintly is, (2) connecting email, (3) which bank senders to watch, (4) chat-to-log expenses, (5) setting a budget. Each step MUST show an emoji/illustration, title, subtitle, and a "Continue" CTA.
