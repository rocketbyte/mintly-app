# Follow-ups — raise-production-quality

Found on the way and left out, because they are outside this change or need a decision.

- **Terms and Privacy Policy.** Sign-in mentions them, but the documents do not exist. The text is there without links until they do.
- **The introduction after sign-up.** `/onboarding` works, but nothing opens it after a new account is created. That was so before.
- **Daily average.** The server gives it for the current month only, so the desktop dashboard shows it only there.
- **Content policy reports.** No service collects them. Until one does, look for `[Report Only]` in the browser's console.
- **Dependencies with a known problem and no usable fix.** None handles data from users:
  - `decode-uri-component`, through `expo-router`: the corrected version cannot be loaded the way `query-string` loads it. It reads only the address in the user's own browser.
  - `image-size`, through `metro`: runs only while building, on our own images.
  - `domutils`, through `react-native-svg`: the corrected version cannot be loaded the way `css-select` loads it. Only used for SVG files with styles, which the app has none of.
- **`react-native-worklets`** is 0.8.1 where Expo 54 expects 0.5.1. It was so before; check it in the next build of the phone apps.
- **Older specs.** Parts of `openspec/specs` (dashboard, onboarding, api-client, alerts-feed, budget-management) describe how the app worked before recent changes. Bring them up to date when these changes are archived.
- **Variable spending** cannot be opened in Activity, because the server has no filter for "not fixed".
