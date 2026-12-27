# add-alert-preferences

## Why
The Plan screen's "Alerts" section renders four switches — over-budget, large
transaction, low balance, weekly summary — but each is hardcoded on with no
handler, so toggling does nothing and the choice is lost. The backend now stores a
per-account `alertPreferences` object on `/me` and gates over-budget alert
generation on it. The app must make the switches controlled and persist changes so
the user can actually turn alerts off.

## What changes
- `alerts-feed`: MODIFIED — the four Plan-screen alert switches become controlled by
  the account's `alertPreferences` from `/me`, defaulting to on when unset. Flipping a
  switch applies immediately (optimistic) and persists via `PATCH /me`, reverting on
  failure. Preferences are per-account; there is no tenant-shared alert setting.

## Impacted capabilities
- `alerts-feed` (MODIFIED)

## Out of scope
- UI for large-transaction, low-balance, or weekly-summary alerts themselves — only
  their toggles are wired; the backend does not generate those kinds yet.
- Restyling the Alerts section; only the switches' value and persistence change.

## Cross-repo
Paired with `mywallet/openspec/changes/add-alert-preferences/` (producer), which owns
the `alertPreferences` shape and the `/me` contract. This repo is the consumer and
ships after the producer accepts `alertPreferences` on `PATCH /me`. See
`openspec.link.json`.
