# Follow-ups — restore-friendly-design

Open points found while building. None of them blocks this change.

- **Late payments need the cards.** `GET /insights/summary` lists only payments still to come, so Home also
  asks for `/credit-cards` to know of a late one. If the summary carried late payments, Home would need
  one request less.
- **The daily average is not in the summary.** It comes from `/transactions/spending-pace`, and only for the
  current month; earlier months show no average. With it in the summary, Home would need one request less.
- **Entry size.** The entry scripts are about 5 kB under their limit (see `scripts/entry-size.json`). The note, the
  suggestions and every page but Home, Activity and sign-in already load apart; the next larger addition to Home will need the same.
- **Store icons and the splash image** still show the previous mark. They were out of scope; only the web
  favicon has the leaf.
- **Archive order.** `raise-production-quality` goes first: it creates the `insights-experience` and
  `app-quality` specs that this change modifies.
