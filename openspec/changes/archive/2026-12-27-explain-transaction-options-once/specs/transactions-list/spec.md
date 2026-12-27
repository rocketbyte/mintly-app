# Transactions List — Delta

## ADDED Requirements

### Requirement: One-time explanation of transaction options
After a user applies a transaction option and the change is saved, the app MUST
present a clear, plain-language explanation of what that option does, in a
dismissible info sheet that includes an information icon and a confirm
("Got it") action. The explanation MUST be understandable to a non-technical
user and MUST accurately describe the resulting behavior — including, for the
recurrent option, that the transaction is re-created the same day next month and
that a day which does not exist in a shorter month (e.g. the 31st when the next
month has 28 days) falls on that month's last day.

Each explanation MUST be shown at most **once per option type per app session**:
once the user acknowledges it, the app MUST record that in in-memory state and
MUST NOT show that option's explanation again until the app is closed or its
state is cleared. The "seen" state MUST NOT be persisted across app restarts.

Explanations MUST be provided for the options with non-obvious behavior: mark as
recurrent, mark as fixed expense, change income/expense, convert amount, and
change category. The explanation MUST appear only when the action actually
changes state (e.g. marking on), not on a no-op.

#### Scenario: First time marking a transaction recurrent
- **Given** the user has not yet seen the recurrent explanation this session
- **When** they mark a transaction as recurrent and it saves
- **Then** an info sheet appears explaining that it will be re-created next month on the same day (and how a non-existent day falls on the month's last day)

#### Scenario: Second time is silent
- **Given** the user already acknowledged the recurrent explanation this session
- **When** they mark another transaction as recurrent
- **Then** no explanation sheet is shown

#### Scenario: Each option type explained independently
- **Given** the user has seen the recurrent explanation but not the fixed-expense one
- **When** they mark a transaction as a fixed expense
- **Then** the fixed-expense explanation is shown (its own once-per-session state)

#### Scenario: Cleared on app restart
- **Given** the user acknowledged explanations in a previous session
- **When** the app is closed and reopened
- **Then** the explanations show again on the next applicable action (state is not persisted)
