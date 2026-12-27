# server-side-transaction-filtering

## Why
The transactions screen fetched the tenant's rows in pages and filtered them in
the client — date scope, category, and search were all applied in a `useMemo`
over the already-downloaded pages. That wastes bandwidth (pages of
non-matching rows are pulled just to be hidden), multiplies round-trips on scroll,
and can make a filter look empty when matching rows simply live on a not-yet-fetched
page. The backend list endpoint already filters; the client just wasn't using it.

## What changes
- `transactions-list`: MODIFIED — search MUST be sent to the server (debounced
  ~250ms) and match `merchant` and `note`; the list shows the server-matched
  rows rather than filtering downloaded pages locally.
- `transactions-list`: ADDED — the date-scope, category, and search filters MUST
  be applied by the API. The screen MUST request only matching rows and paginate
  the filtered result, and MUST NOT re-filter rows on the client. Day grouping and
  per-day totals are unchanged — they are computed over the rows the server
  returns.
- Implementation: `useTransactions(filters)` keys the infinite query by the
  active filters and forwards them to `GET /transactions`; the screen maps its
  date chip to `startDate`/`endDate`, passes `category` and the debounced
  `search`, and drops the local filtering memo. `keepPreviousData` keeps the list
  from flashing empty between filter changes.

## Impacted capabilities
- `transactions-list` (MODIFIED + ADDED)

## Cross-repo
Paired with `mywallet/openspec/changes/server-side-transaction-filtering/`
(producer). The backend ships first so `search` matches `note` as well and the
category index is in place. See `openspec.link.json`.

## Out of scope
- The filter UI (pills/sheets) from `redesign-transaction-filters`.
- The dashboard's recent-transactions and balance queries (already server-scoped).
- Multi-select category filtering.
