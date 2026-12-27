# normalize-transaction-merchant-text

## Why
The backend is changing so that every transaction's `merchant` is stored in a canonical, presentable form (Title Case with preserved acronyms, NFC, no surrounding noise). For the visual cleanup to actually land, the frontend MUST stop applying its own ad-hoc casing (`.toUpperCase()` for emphasis, `.toLowerCase()` for "consistency", `textTransform: uppercase` in CSS) and instead render the merchant exactly as the API returns it. Manual entry on the frontend also needs to flow the user's typed merchant to the API without preemptive client-side massaging — the server is now the single normaliser.

## What changes
- `transactions-list`: MODIFIED — list rows, search highlights, edit-row UI, and the add-transaction form MUST display merchant verbatim from the API and MUST NOT apply CSS or JS casing transforms.
- `dashboard`: MODIFIED — recent-transactions widget MUST follow the same display-as-received rule.

## Impacted capabilities
- `transactions-list` (MODIFIED)
- `dashboard` (MODIFIED)

## Out of scope
- Adding a client-side normaliser. Normalisation lives on the server (see paired backend change).
- Visual redesign of transaction rows beyond the casing rule.
- Renaming or aliasing merchants client-side.

## Cross-repo
Paired with `mywallet/openspec/changes/normalize-transaction-merchant-text/`. See `openspec.link.json` for the linkage record. The backend (producer) ships first so the display-as-received contract on this side is always backed by normalised data.
