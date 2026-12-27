# Budget Management — Delta

## ADDED Requirements

### Requirement: Guests see only budgeted categories
The Plan screen MUST show a read-only member ("guest") of a shared wallet only
the categories the owner actually budgeted — i.e. the categories present in the
server's `budget.categories`. Categories with no configured budget MUST NOT be
rendered for a guest. For the wallet owner (the editable view) the full category
catalog MUST still be shown so any category can be given a budget.

When a guest's wallet has no budgeted categories at all, the category section
MUST show a short explanatory note rather than an empty space.

#### Scenario: Guest sees only configured categories
- **Given** a guest is viewing a shared wallet whose owner budgeted Groceries and Transport but not Entertainment
- **When** the Plan screen renders the category section
- **Then** only Groceries and Transport are listed, and Entertainment is absent

#### Scenario: Owner still sees the full catalog
- **Given** the wallet owner opens their own Plan screen
- **When** the category section renders
- **Then** every expense category is listed so the owner can assign a budget to any of them

#### Scenario: Guest with no budgeted categories
- **Given** a guest is viewing a shared wallet that has no category budgets configured
- **When** the Plan screen renders the category section
- **Then** a short note is shown instead of an empty category list
