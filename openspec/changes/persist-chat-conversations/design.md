# Design — persist-chat-conversations

The contract is in the design.md of `mywallet`. This is what the user sees.

## The assistant
```
Phone                                Computer (1024 px and up)
┌──────────────────────────────┐     ┌───────────────┬──────────────────────────────┐
│ Asistente       [History][+] │     │ [+ Nueva]     │ Asistente                    │
│                              │     │ Hoy           │                              │
│   ── 28 de diciembre ──      │     │ ▌¿Cuánto debo │      ── 28 de diciembre ──   │
│            ¿Cuánto gasté? ▐  │     │ Ayer          │               ¿Cuánto gasté? │
│ ▌Gastaste RD$…               │     │  Gasté 1,250… │ Gastaste RD$…                │
│                              │     │ Noviembre     │                              │
│ [ Pregunta o escribe…   ][↑] │     │  ¿Cómo va mi… │ [ Pregunta o escribe…   ][↑] │
└──────────────────────────────┘     └───────────────┴──────────────────────────────┘
```
- **Opening it continues the last conversation**, with its end in view. With none, Kualtico greets as today.
- **New conversation** shows the greeting. Nothing is created until the first message is sent.
- **History:** a sheet on the phone, a column on the computer. Each row is the first question and its day, grouped by Today,
  Yesterday and month. More load while scrolling.
- **Earlier messages** load when scrolling up, without moving what is being read. A line with the date separates the days.
- **Delete** is in the menu of each conversation, and "Delete all conversations" is in Settings, under privacy. Both ask first, and
  say that it cannot be undone and that saved transactions stay.
- **Privacy in one sentence**, at the top of History: "Your conversations are stored encrypted and only you can see them in Kualtico."

## Texts
| Where | English | Spanish |
|---|---|---|
| Button | New conversation | Nueva conversación |
| Button | History | Historial |
| Empty History | Your conversations will be here | Aquí estarán tus conversaciones |
| History | Your conversations are stored encrypted and only you can see them in Kualtico. | Tus conversaciones se guardan cifradas y solo tú puedes verlas en Kualtico. |
| Confirm | Delete this conversation? It is deleted on all your devices and cannot be undone. The transactions you saved stay. | ¿Borrar esta conversación? Se borra en todos tus dispositivos y no se puede deshacer. Las transacciones que guardaste se quedan. |
| Settings | Delete all conversations | Borrar todas las conversaciones |
| Not saved | The answer was not saved. Try again. | La respuesta no se guardó. Inténtalo otra vez. |
| Gone | This conversation no longer exists | Esta conversación ya no existe |

## Behaviour
- **Address:** `/chat?c=<id>` for a conversation, `/chat` for the last one. The id opens nothing without the owner's session.
- **Source of truth:** the server, read with the app's query client, in memory only. The store keeps only the answer being
  written and the text of the input. Signing out or changing account or wallet clears both.
- **Ids:** the app makes `conversationId` and `messageId` as UUIDs. They have to be unique for one user, not secret, so no native package
  is needed where `crypto.randomUUID` is missing.
- **Try again** reuses the same `messageId`, so the question is not repeated.
- **Two devices:** the conversation is read again when the assistant opens, when the window or app comes back to the front, and every
  3 seconds while the last answer is being written on another device, for up to 2 minutes. An answer being written here is never replaced.
- **Deleted elsewhere:** reading it again answers 404, and the app shows "This conversation no longer exists" with New conversation.
- **Proposals:** Save sends the `proposalId`, also after Edit. "Not sure if it was saved" becomes Try again, which is now safe.
- **Daily limit:** the server does not store that question, so it goes back to the input.
- **At first load:** the assistant is loaded when it opens. The entry download is near its limit of 680,000 bytes; moving the messages out of the
  saved session and the store must leave it no larger than before.

## Rejected
- **One endless conversation.** Simpler to look at, but old subjects confuse the assistant, and one subject could not be deleted alone.
- **A copy on the device** for reading without connection. It would leave messages about money readable on shared computers.
