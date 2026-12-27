# Dashboard — Delta

## ADDED Requirements

### Requirement: Fixed pending amount in its explanation
The Fixed stat's explanation sheet MUST end with a dynamic footer stating the
remaining fixed amount still pending to pay this month, sourced from the backend
`reservedForFixed`, with the amount emphasised. When `reservedForFixed` is greater
than 0 the footer MUST state that amount as still due; when it is 0 the footer MUST
say the month's fixed bills are all paid; while the value is unavailable (loading)
the footer MUST be omitted. The value MUST come from the backend and MUST NOT be
recomputed on the client.

#### Scenario: Pending fixed amount is shown
- **Given** the backend `reservedForFixed` is 6760
- **When** the user taps the Fixed stat
- **Then** the explanation ends with a footer stating ~6760 in fixed bills is still due this month, with the amount emphasised

#### Scenario: All fixed bills paid
- **Given** the backend `reservedForFixed` is 0
- **When** the user taps the Fixed stat
- **Then** the footer says this month's fixed bills are all paid
