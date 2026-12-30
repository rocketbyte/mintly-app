# modernize-app-as-billete

**Pairs with** `modernize-app-as-billete` in `mywallet`: the projected interest, the access for agents and the assistant's name. That side ships first.
**Builds on** `redesign-app-experience`, `add-monthly-expenses-view` and `rename-app-to-kualtico`, all on `main`. Archive them before this one.

## Why
- The app looks pale: one light green fills the main block, the menu, the icons, the filters, the links and the notes, so nothing stands out and the brand says nothing.
- The month does not show what its bills will cost in interest if they are not paid, because each card charges it on its own dates, often in the next month.
- A card can only be one of six dark colours.
- Changing place is abrupt, and some waits show a spinner or a shape that is not the one that comes.

## What changes
- **Name:** Billete.
- **Look:** neutral surfaces with depth, one strong block per screen, a second colour for what is estimated or written by the assistant, and green only for the brand and the main action. New typeface.
- **Components:** the anatomy of shadcn/ui, drawn with our own components. On a computer, details and forms open in a side panel; on a phone, in a sheet.
- **Cards:** 24 colours and any other through two sliders, with a live preview.
- **Interest:** calculated and projected, side by side, card by card, in Spending and on each card.
- **Speed:** soft changes of place, placeholders with the shape of what comes, and pages prepared before they are opened.
- **Agents:** a place in Settings to create and remove the keys that let an AI agent read the wallet.

## Impacted capabilities
- `theming-and-layout` (MODIFIED, ADDED, REMOVED), `app-quality` (ADDED), `credit-cards-experience` (ADDED), `insights-experience` (ADDED),
  `agent-access` (new, ADDED), `onboarding` (MODIFIED)

## The name: a risk to settle before the stores
**"Billete" is one letter from "Billet"**, the wallet of Centro Financiero BHD, which is a finance app in the Dominican App Store. Users can take one for the other, the stores can refuse it,
and BHD can object. `billete.com` and `billete.app` are taken. The owner should ask for a trademark opinion before the stores or a logo.
The owner asked for this name, so it is built. It is written in one place in the code, so that another name is a small change.

## Out of scope
- Where things are: the five places, Add, the filters and the order of the blocks stay as `redesign-app-experience` left them.
- Any calculation in the app. Every figure comes from the server.
- Technical names: app ids, the Firebase project, its address, and the keys of what is saved on the device.
- A new domain, and the text of the stores.
