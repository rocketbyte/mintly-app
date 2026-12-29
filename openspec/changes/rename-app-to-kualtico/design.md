# Design

- Only visible text changes. `app.json` changes `name` and keeps `slug`, `scheme`, `bundleIdentifier` and `package`.
- The keys `mintly.language`, `mintly.theme`, `mintly.activeWalletId` and `mintly.session` stay, so nobody loses what they chose.
- The phone shows the new name after `npx expo prebuild --clean`, which writes the native projects again.
- The Google consent screen takes its name from the Google Cloud console, not from this code.
- `restore-friendly-design`, `redesign-app-experience` and `add-monthly-expenses-view` already use the new name in their requirements.
