# persist-chat-conversations

**Depends on** the change of the same name in `mywallet`, which is **deployed first**, and on `redesign-app-experience`.

## Why
The conversation with Kualtico exists only where it was held: in one browser tab, or in the phone app until it closes. Changing
device, opening a new tab or restarting shows an empty assistant. Messages about money are also left readable in the browser's storage.

## What changes
- `chat-experience`: the assistant opens the last conversation, on any device. Earlier ones are in History, and a new one can be started.
- `chat-experience`: a conversation, or all of them, can be deleted.
- `chat-experience`: a proposal shows the same state everywhere and can be saved only once.
- `navigation-state`: the conversation survives a refresh because it comes from the server. It is no longer stored in the browser.

## Impacted capabilities
- `chat-experience` (ADDED, MODIFIED, REMOVED), `navigation-state` (MODIFIED)

## Out of scope
- Searching, renaming, sharing or exporting conversations.
- Reading conversations without a connection.
- Bringing over the conversation open in a tab before the update: it exists only there, and the server cannot confirm it.
