# Design — persist-navigation-state

- **Identity in the URL, view choices in the tab's session.** Which item is open is part of
  the address. Filters, period and chat live in `sessionStorage`: they survive a refresh but
  a new visit starts clean, so an old filter never hides data days later.
- **The period is stored by name** ("last month"), not by dates, so it stays right after
  midnight and at month end.
- **Session state is read together with theme and language**, before the first visible frame.
- **Signing out clears it**, and does not remember the page, so the next person starts fresh.
