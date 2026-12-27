# Dashboard — Delta

## ADDED Requirements

### Requirement: Category breakdown reflects the selected period
The dashboard MUST show a per-category spending breakdown computed from the selected period's transactions, updating whenever the period filter changes.
Spending MUST be grouped by category from the period's expense transactions, and
the card's header MUST reflect the selected period (not a fixed/hardcoded month).
The breakdown's total (e.g. the donut centre) MUST equal the period's total spend.

#### Scenario: Changing the period updates the categories
- **Given** the dashboard category breakdown is showing This month
- **When** the user selects "Last month" in the period picker
- **Then** the categories and their amounts update to last month's spending

#### Scenario: Header shows the selected period
- **Given** any selected period
- **When** the Categories card renders
- **Then** its header reflects that period rather than a hardcoded month name

### Requirement: All categories are reachable
The dashboard category breakdown MUST make every category with spending in the period reachable, not only a fixed top few.
The list MUST be scrollable when it exceeds the visible area, and each row MUST
show the category and its amount for the period.

#### Scenario: Reviewing every category
- **Given** the period has spending across more categories than fit on screen
- **When** the user scrolls the category list
- **Then** they can see every category's amount, not just the top few

#### Scenario: No spending in the period
- **Given** the selected period has no expenses
- **When** the Categories card renders
- **Then** it shows an empty state rather than an empty or broken chart
