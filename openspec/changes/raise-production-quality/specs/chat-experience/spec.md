# Chat Experience — Delta

## ADDED Requirements

### Requirement: Nothing is saved without confirmation
A transaction from the assistant MUST appear as a card with its amount, merchant, date and category, and MUST be saved only when the user taps Save. The app MUST NOT create transactions by reading the user's text.

#### Scenario: Question with a number
- **When** the user sends "How much did I spend in the last 30 days?"
- **Then** no transaction is created or proposed by the app

#### Scenario: Double tap
- **Given** a proposed expense
- **When** the user taps Save twice quickly
- **Then** one transaction is created, and the card shows it as saved

### Requirement: Only working controls
The assistant MUST NOT show a control without a function, and its suggestions MUST be questions it can answer with the wallet's data.

#### Scenario: Read-only member
- **Given** a member with read-only access
- **When** they open the assistant
- **Then** every visible suggestion can be sent, or none is shown, and the reason is explained

### Requirement: Failures and limits are clear
When an answer fails the app MUST keep the question and offer to try again. When the daily limit is reached it MUST say when the assistant is available again.

#### Scenario: Connection lost during an answer
- **Given** half an answer has arrived
- **When** the connection is lost
- **Then** the text received stays, marked as incomplete, with Try again
