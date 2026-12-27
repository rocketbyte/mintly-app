# Transactions List — Delta

## MODIFIED Requirements

### Requirement: Search
The screen MUST offer a search input whose term is sent to the server, debounced (~250ms) so each keystroke does not trigger a request.
The search MUST match the caller's `merchant` and `note` case-insensitively, and
the list MUST show the rows the server returns for that term rather than filtering
already-downloaded rows on the client.

#### Scenario: User searches "amazon"
- **Given** the user has 12 Amazon-related transactions
- **When** they type "amazon" in the search box
- **Then** after the debounce window a request is made and the list shows only the server-matched rows

#### Scenario: Search matches a note
- **Given** a transaction whose `note` contains "birthday" but whose merchant does not
- **When** the user searches "birthday"
- **Then** that transaction appears in the results

## ADDED Requirements

### Requirement: Filters are applied server-side
The screen MUST apply its date-scope, category, and search filters by querying the API, not by filtering downloaded rows in the client.
The request MUST carry the active filters (category, search term, and the date
range derived from the selected date scope), and the infinite-scroll pagination
MUST page through the filtered result set so non-matching rows are never fetched.
The screen MUST NOT keep a client-side pass that re-filters rows. Day grouping and
per-day totals MUST be computed over the rows the server returns, leaving those
calculations unchanged.

#### Scenario: Changing a filter refetches matching rows
- **Given** the list is showing this month's transactions
- **When** the user selects the "Groceries" category
- **Then** the screen requests groceries for the active date range and shows only those rows, without having downloaded other categories first

#### Scenario: Pagination stays within the filtered set
- **Given** a category filter is active and more matching rows exist than one page
- **When** the user scrolls to the end
- **Then** the next page request carries the same filters and appends only matching rows

#### Scenario: Grouping and totals are preserved
- **Given** filtered rows are returned by the server
- **When** the list renders
- **Then** rows are grouped by day with per-day totals exactly as before, computed over the returned rows
