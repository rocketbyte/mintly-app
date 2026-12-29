# Tasks — persist-chat-conversations (app)

**Do not merge into `main` until the server is deployed:** merging publishes the app. Check that `GET /api/chat/conversations` on the
production API, without a session, answers 401 and not 404.

## 1. Data
- [ ] 1.1 Services, types and query keys: list, messages in pages, delete one, delete all, dismiss; `streamChat` with both ids
- [ ] 1.2 The store keeps only the answer in progress and the input; the rest comes from the server
- [ ] 1.3 Remove messages from the saved session, and delete those stored by earlier versions
- [ ] 1.4 Fake API with the server's contract: pages, retry, stopped, not saved, answering on another device

## 2. Screens
- [ ] 2.1 Open the last conversation or the one in the address; earlier messages when scrolling up; dates
- [ ] 2.2 New conversation and History, on phone and computer
- [ ] 2.3 Delete one, and all from Settings, with confirmation
- [ ] 2.4 Try again, not saved, gone, daily limit
- [ ] 2.5 Proposals with the state of the server, and Save with `proposalId`

## 3. Finish
- [ ] 3.1 Words in English and Spanish
- [ ] 3.2 Flow tests: two browsers with the same account see the same conversation; save on both creates one transaction; another account sees nothing; after signing out nothing of the chat is in the browser's storage
- [ ] 3.3 Screens at 320, 390 and 1280 px, in both themes: none, one, many, long title, loading, error, 200 messages; keyboard and screen reader in History
- [ ] 3.4 Entry download not larger than before; types, lint, unit tests and `node scripts/openspec-sync.mjs check` pass

## 4. Release
- [ ] 4.1 With the deployed server and a real account: ask on the web, continue on the phone, delete on the phone, and see it gone on the web
