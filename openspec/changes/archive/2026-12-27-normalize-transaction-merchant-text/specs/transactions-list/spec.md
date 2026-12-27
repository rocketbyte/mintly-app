# Transactions List — Delta

## MODIFIED Requirements

### Requirement: List sorted newest-first
The transactions screen MUST display transactions sorted by `transactionDate` descending. Each row MUST show merchant, amount with sign, category, date, and (where applicable) bank name.

The merchant value MUST be rendered exactly as returned by the API. The screen MUST NOT apply any JavaScript casing transform (`.toUpperCase()`, `.toLowerCase()`, custom title-casing) or CSS casing transform (`text-transform: uppercase | lowercase | capitalize`) to the merchant element. Visual emphasis MAY be applied via weight, size, or colour, but not by changing case.

#### Scenario: Merchant rendered verbatim
- **Given** the API returns a transaction with `merchant: "Amazon Marketplace"`
- **When** the row renders
- **Then** the merchant element's text node equals `"Amazon Marketplace"` character-for-character

### Requirement: Manual add
The screen MUST expose an "Add transaction" CTA that opens a form for merchant, amount, currency (defaulting to tenant currency), category, type (income/expense), and date. On submit, the entry MUST be created via the API and prepended to the visible list.

The merchant value typed by the user MUST be sent to the API unchanged (aside from the natural behaviour of the input control). The frontend MUST NOT preemptively case, title-case, or otherwise rewrite the merchant before the POST. The normalised value returned in the API response MUST be what is shown in the prepended row.

#### Scenario: User types a lowercase merchant
- **Given** the user types `"chipotle"` into the merchant input
- **When** they submit the form
- **Then** the request body sends `merchant: "chipotle"` and the prepended row shows `"Chipotle"` from the API response

### Requirement: Edit existing transaction
Tapping a row MUST open an editor allowing changes to merchant, amount, category, type, date, and note. Saving MUST patch the API and update the visible row in place. AI-extracted fields (`confidence`, raw extraction blob) MUST NOT be editable.

The merchant input MUST be pre-filled with the API value verbatim and submitted to the API unchanged. After save, the row MUST display the merchant from the PATCH response, not from local state.

#### Scenario: User edits merchant with mixed casing
- **Given** a row with `merchant: "Amazon Marketplace"` is opened for editing
- **When** the user changes the input to `"amzn prime"` and saves
- **Then** the request body sends `merchant: "amzn prime"`, and the row updates to `"Amzn Prime"` taken from the PATCH response
