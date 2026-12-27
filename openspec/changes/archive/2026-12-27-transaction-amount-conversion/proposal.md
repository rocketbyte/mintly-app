# transaction-amount-conversion

## Why
A transaction's amount sometimes lands in the wrong scale/currency — e.g. an
amount captured as "1" that the user knows should be the local-currency
equivalent (1 USD ≈ 58.5 DOP). The user wants to correct the number in place by
applying a conversion rate, without deleting and re-entering the row.

This is deliberately a **numeric** conversion, not a currency feature: email-synced
transactions carry no reliable currency, so the app does not model or display a
per-transaction currency. The action simply multiplies or divides the amount by a
user-supplied rate.

## What changes
- `transactions-list`: ADDED — the transaction row's options sheet MUST offer a
  "Convert amount" action. It MUST let the user choose an operation (multiply or
  divide) and enter a positive rate, show a live preview of the resulting amount,
  and on confirm patch the transaction's amount accordingly. The transaction's
  direction (income/expense sign) MUST be preserved; only the magnitude changes.
  The step MUST follow the app's existing sheet pattern (a step within the same
  bottom sheet, web and mobile).

## Impacted capabilities
- `transactions-list` (ADDED)

## Out of scope
- Any backend change — conversion is a normal `amount` patch on the existing
  `PATCH /transactions/:id`; no currency is stored or shown.
- Automatic FX rate lookup — the rate and operation are user-supplied.
- Bulk conversion of multiple rows.
