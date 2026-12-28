# Design — persist-navigation-state

- **Identity in the URL, view choices in the tab's session.** Which item is open is part of
  the address. Filters, period and chat live in `sessionStorage`: they survive a refresh but
  a new visit starts clean, so an old filter never hides data days later.
- **The period is stored by name** ("last month"), not by dates, so it stays right after
  midnight and at month end, also in a tab that stays open.
- **Session state is read together with theme and language**, before the first visible frame.
- **Signing out clears it**, and does not remember the page, so the next person starts fresh. The
  saved state also carries the user's id: another account that turns up in the same tab
  never gets it.
- **Only the page asked for before signing in is remembered.** It is kept in the tab's
  session, so refreshing the sign-in page does not lose it. `/` is never remembered, as it
  is the sign-in page's own address.
- **Back after a refresh** uses the browser's Navigation API, because the router forgets
  earlier pages on reload. Browsers without it go to the dashboard.
- **Settings keeps the desktop menu beside it**, so that its entry can be highlighted. On
  mobile it stays a full screen.
- **Menu entries are real links** with an address. An element that only has the link role gets
  no Enter key handling from react-native-web, which leaves that to the browser.
- **Hosting uses clean addresses.** `/analysis/*` serves the insight page's document, and any
  other unknown address serves a page that redirects to `/`. The no-cache rule matches
  addresses without a file extension, as `*.html` no longer matches any page.
- **Native apps** have no refresh or session storage: every launch is a new visit.
