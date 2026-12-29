# Budget Management — Delta

## ADDED Requirements

### Requirement: Changes survive a change of tab
Leaving the budget for the other tab of Spending with changes not saved MUST ask whether to save or discard them, as leaving for any other place does.

#### Scenario: To the month and back
- **Given** a limit changed and not saved
- **When** the owner presses Month
- **Then** the app asks whether to save or discard, and closing that question keeps the change in the budget
