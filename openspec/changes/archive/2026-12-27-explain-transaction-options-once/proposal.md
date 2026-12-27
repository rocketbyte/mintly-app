# explain-transaction-options-once

## Why
The per-transaction options (mark recurrent, mark fixed expense, change
income/expense, convert amount, change category) each trigger non-obvious system
behavior — e.g. a recurrent transaction is auto-recreated next month, with a
special rule when the day doesn't exist in a shorter month. Users have no way to
know what an option actually does. After applying one, the app should explain, in
plain language, what just happened — once per option type per session, so it's
informative the first time without nagging on every repeat.

## What changes
- `transactions-list`: ADDED — after a user applies a transaction option and the
  change is saved, the app MUST show a clear, plain-language explanation of what
  that option does, presented in a dismissible info sheet with an information
  icon. Each explanation MUST be shown at most **once per option type per app
  session**: once acknowledged it MUST NOT reappear for that option type until
  the app is closed or its in-memory state is cleared. Explanations MUST be
  provided for the options with non-obvious behavior: recurrent, fixed expense,
  income/expense, convert amount, and change category.

## Impacted capabilities
- `transactions-list` (ADDED)

## Out of scope
- Persisting the "seen" state across app restarts (intentionally session-only).
- Explanations for self-evident actions (add comment) or destructive ones
  (delete, already confirmation-gated).
- A separate help/onboarding screen — this is contextual, post-action only.
