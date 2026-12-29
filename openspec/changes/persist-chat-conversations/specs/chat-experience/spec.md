# Chat Experience — Delta

## ADDED Requirements

### Requirement: The same conversation on every device
The assistant MUST open the person's last conversation, whatever device it was held on, with its end in view. Returning to the app MUST show what was added on another device.

#### Scenario: From the web to the phone
- **Given** a question asked on the web
- **When** the same person opens the assistant on their phone
- **Then** they see the question and its answer, and can go on from there

#### Scenario: New tab
- **Given** an earlier conversation
- **When** the user opens the app in a new tab and goes to the assistant
- **Then** the conversation is there

#### Scenario: Cannot be loaded
- **When** the conversation cannot be loaded
- **Then** an error with Try again is shown, not an empty conversation

### Requirement: Earlier conversations are easy to find
The user MUST be able to start a new conversation and to open any earlier one from History, which shows the first question and the day of each, latest first. Starting one without sending a message MUST NOT leave an empty conversation.

#### Scenario: Open an earlier one
- **Given** conversations of this month and the last
- **When** the user opens History and chooses one of the last month
- **Then** its messages appear and a new question continues it

#### Scenario: Long conversation
- **Given** a conversation with hundreds of messages
- **When** the user scrolls up
- **Then** earlier messages load without moving what they are reading

### Requirement: The user can delete conversations
The user MUST be able to delete one conversation, and all of them from Settings. The app MUST ask first, and MUST say that it cannot be undone and that saved transactions stay. On failure the conversation MUST stay visible, with an error.

#### Scenario: Deleted on another device
- **Given** a conversation open on the web and deleted on the phone
- **When** the user returns to the web
- **Then** the app says it no longer exists and offers a new one

### Requirement: Conversations are not left on the device
The app MUST NOT write the text of conversations to the storage of the browser or phone, and MUST remove what earlier versions stored. After signing out, no conversation MUST be visible or recoverable from the app.

#### Scenario: Shared computer
- **Given** a user who signed out
- **When** another person signs in on the same browser
- **Then** they see only their own conversations

### Requirement: A proposal has one state
A proposal MUST show the same state on every device, and saving it MUST create one transaction even when it is saved again.

#### Scenario: Already saved elsewhere
- **Given** a proposal saved on the phone
- **When** the user opens the conversation on the web
- **Then** it shows as saved, without a Save button

#### Scenario: Not clear if it was saved
- **Given** the connection was lost while saving
- **When** the user tries again
- **Then** there is one transaction

## MODIFIED Requirements

### Requirement: Chat tab
The app MUST expose the assistant in the main tab bar (mobile) and the sidebar (web). Its conversations MUST come from the server.

#### Scenario: Open the assistant
- **When** the user chooses Assistant in the menu
- **Then** their last conversation opens, or the greeting when they have none

### Requirement: Failures and limits are clear
When an answer fails the app MUST keep the question and offer to try again, without repeating the question. When the daily limit is reached it MUST say when the assistant is available again and MUST NOT lose the question.

#### Scenario: Connection lost during an answer
- **Given** half an answer has arrived
- **When** the connection is lost
- **Then** the text received stays, marked as incomplete, with Try again

#### Scenario: Try again
- **Given** an incomplete answer
- **When** the user tries again
- **Then** the new answer replaces it, and the question appears once on every device

#### Scenario: Daily limit
- **Given** the daily limit is reached
- **When** the user sends a question
- **Then** it returns to the input, with the time when it can be sent

## REMOVED Requirements

### Requirement: Conversation history sent on each turn
Reason: the server reads the stored conversation, so the app sends only the new question and the ids.
