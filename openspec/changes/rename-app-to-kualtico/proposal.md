# rename-app-to-kualtico

## Why
At least two money apps in the App Store are already called Mintly, and `mintly.com` is taken. The owner chose
**Kualtico**, from *cualto*, the popular Dominican word for money.

## What changes
- The app, the page titles, the menu and every text, in English and Spanish, say Kualtico.
- The assistant calls itself Kualtico (backend, same change id).

## Impacted capabilities
- `theming-and-layout` (ADDED), `onboarding` (MODIFIED)

## Out of scope
- Names that people do not see: the repository, the package, the Firebase project and its web address, the
  application ids, the `mintly://` scheme and the keys of what is saved on the device. Changing them would sign
  people out, lose their settings or break the Google sign-in.
- The logo and the store icons.
- Registering the domains and the trademark, which the owner does.
