# Dashboard — Delta

## MODIFIED Requirements

### Requirement: Recent activity
The dashboard MUST show the most recent N (default 5) transactions for the selected period, each showing merchant, amount with sign, category, and date. Tapping an item MUST navigate to the transaction detail (or the transactions list scoped to that item — v1 may use either).

The merchant value MUST be rendered exactly as returned by the API, with no JavaScript or CSS casing transform applied to the merchant element. Visual emphasis MAY use weight, size, or colour, but not case.

#### Scenario: Recent transaction merchant rendered verbatim
- **Given** the API returns a recent transaction with `merchant: "Café Bustelo"`
- **When** the recent-activity item renders
- **Then** the merchant element's text node equals `"Café Bustelo"` character-for-character
