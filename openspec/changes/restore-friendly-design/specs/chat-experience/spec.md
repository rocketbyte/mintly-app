# Chat Experience — Delta

## ADDED Requirements

### Requirement: Kualtico starts the conversation
An empty conversation MUST greet the user by name when it is known and offer up to four questions that the data of their wallet can answer. Choosing one MUST send it. A question brought from another screen MUST be written in the input without being sent.

#### Scenario: Questions of this month
- **Given** a wallet whose largest category is Groceries and with a card balance
- **When** the assistant opens
- **Then** it offers a question about Groceries and one about the cards

#### Scenario: Wallet without data
- **Given** a wallet without transactions
- **When** the assistant opens
- **Then** it offers no questions, and says that an expense can be told in words

#### Scenario: Question from the note
- **Given** a conversation in progress
- **When** the user taps "Ask about this" in Kualtico's note
- **Then** the conversation stays, and the question waits in the input
