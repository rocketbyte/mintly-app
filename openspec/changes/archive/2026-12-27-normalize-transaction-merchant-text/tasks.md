# Tasks — normalize-transaction-merchant-text

## Implementation
- [ ] Audit all places that render a transaction merchant (transactions list rows, search results, edit dialog/form, add-transaction form preview, dashboard recent-transactions widget). Remove every `.toUpperCase()` / `.toLowerCase()` / `text-transform: uppercase|lowercase|capitalize` applied to merchant text.
- [ ] Audit the add-transaction and edit flows to confirm the typed merchant value is sent to the API unchanged (no pre-submit casing or trimming beyond what the input control does naturally).
- [ ] Add a regression snapshot or visual test that renders a row with merchant `"Amazon Marketplace"` and asserts the DOM text node is exactly `"Amazon Marketplace"`.

## Tests
- [ ] Component test on the transaction row: render with merchant `"Amazon Marketplace"` and verify no `textTransform` style is applied to the merchant element.
- [ ] Component test on the dashboard recent-transactions item with the same assertion.
- [ ] Manual smoke: after backend deploy, scroll the list on a real account and confirm previously all-caps merchants now display in Title Case.

## Cross-repo handoff
- [ ] Wait for the backend deploy + backfill to complete before merging this side.
- [ ] Ensure the sibling change is deployable (or feature-flagged) before merging this side.
- [ ] Archive both change folders the same day.
