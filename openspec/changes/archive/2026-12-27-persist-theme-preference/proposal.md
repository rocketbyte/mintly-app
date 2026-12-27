# persist-theme-preference

## Why
The light/dark theme is currently seeded from the device OS scheme and toggled
only in memory, so the user's choice is lost on the next launch and does not
follow them to another device. The backend now stores a per-account `theme`
preference on `/me`. The app must read that preference on startup and write it
back whenever the user flips the toggle, so the selection is durable. When no
preference is stored, the dark switch is off and the app renders light.

## What changes
- `theming-and-layout`: MODIFIED — the initial theme comes from the persisted
  account `theme` preference (via `/me`) rather than the OS scheme, defaulting to
  light when unset. The theme toggle persists the new value to `PATCH /me` while
  applying it immediately (optimistic).

## Impacted capabilities
- `theming-and-layout` (MODIFIED)

## Out of scope
- The backend contract itself — owned by the paired `mywallet` change (producer).
- Adding a "follow system" / auto option; only explicit light/dark are stored.
- Restyling any screen; only the source and persistence of the theme flag change.

## Cross-repo
Paired with `mywallet/openspec/changes/persist-theme-preference/` (this repo is
the consumer). See `openspec.link.json` for the linkage record.
