# add-sender-watchlist

## Why
The backend now gates email ingestion by a per-tenant sender watchlist: only
mail from senders the user has listed reaches the AI pipeline, and an empty
list means nothing is analyzed. The app must therefore (1) let users see and
manage that list, and (2) make sure new users populate it during onboarding —
otherwise their linked inbox would silently produce no transactions. Existing
users get their list pre-populated by the backend backfill, so the settings
screen shows it already filled in.

## What changes
- `sender-management` (NEW capability): a "Bank senders" section in Settings —
  lists the tenant's watched senders, supports adding (address or domain) and
  removing entries, shows a prominent warning state when the list is empty
  (because ingestion is effectively paused), and is owner-only for writes.
- `onboarding` (MODIFIED): the flow gains a bank-senders step after the
  email-connect step, where the user can enter one or more bank sender
  addresses/domains that are saved immediately via the API. Skip remains
  available (per the existing skip requirement), but the step copy makes the
  consequence clear.

## Impacted capabilities
- `sender-management` (ADDED)
- `onboarding` (MODIFIED)

## Cross-repo
Paired with `mywallet/openspec/changes/add-sender-watchlist/` (producer), which
owns the watchlist contract (`GET/POST /api/senders`, `DELETE /api/senders/:id`)
and the ingestion gate. Backend ships first.

## Out of scope
- Sender suggestions mined from the user's stored emails (future change).
- A picker of known banks/presets (users type their bank's sender directly).
- Member (read-only wallet) editing — members can view, never modify.
