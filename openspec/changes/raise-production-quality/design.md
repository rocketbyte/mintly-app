# Design — raise-production-quality

## Decisions
1. **Mobile first, one system.** Every colour, size and space comes from a token. Below
   1024 px the new layout applies. From 1024 px the sidebar and the side-by-side dashboard
   stay; they use the same blocks, figures and pages as the phone. Between 768 and 1024 px
   there never was a sidebar, so those widths share the phone's bar.
2. **Calm screens.** One main figure per screen, one accent colour, no decoration that
   does not inform. Red only for money that needs action, never for a normal expense.
3. **The server calculates.** The app formats and explains. It does not add, project or
   compare amounts.
4. **Every number has a sentence.** A figure that needs interpretation carries one short
   line in plain words: "20% more than on this day last month".
5. **No new UI library.** Extend `components/primitives`. Icons come from one icon set.
6. **Colour is never the only signal.** An icon, sign or word says the same.

## Tokens
Space 4, 8, 12, 16, 24, 32. Radius 12 for controls, 20 for cards, full for chips. Text 12, 14,
16, 20, 28, 36; nothing under 12. Cards use a hairline border and at most one soft
shadow. Figures use tabular numerals. Motion 150–250 ms, and none when the system asks
for reduced motion.

Text and icon colours, at 4.5:1 or better on page, card, field and tinted backgrounds. A test
measures every pair in both themes:

| Token | Light | Dark |
|---|---|---|
| accent (also the button fill, white text) | `#0B7956` | `#3FBF8F` as text; fill stays `#0B7956` |
| positive | `#187A46` | `#1FA05C` |
| negative | `#C23339` | `#DB6C71` |
| warning | `#94610A` | `#C07E0D` |
| info | `#3268BD` | `#5F8FD9` |
| muted | `#5A6A62` | `#8B9C93` |

The current colours stay for fills and charts, where text is not placed on them.

## Navigation on mobile
Bottom bar, icon and label: **Home · Activity · Add · Plan · Assistant**. Add opens the
new-transaction sheet. Alerts is a bell with its unread count in the top bar of Home.
Cards opens from Home and Plan. Analysis opens from Home. Settings opens from the profile
picture. Every page that is not in the bar has a Back button with a fixed parent:

| Page | Parent |
|---|---|
| Analysis, Alerts, Settings, Cards | Home |
| Card detail | Cards |
| One daily report | Analysis |

These pages sit over the sections instead of inside them, so each has its own address and Back.
Back returns to the previous page of the app when there is one, also after a refresh, and to the
parent otherwise. On the web, sections replace each other in the browser's history, and an open
sheet has an entry of its own, so the browser's Back closes just the sheet.

An alert opens what it is about: over a limit or low balance opens Plan, a large purchase opens
Activity with the largest expenses first, a tip opens Analysis. Only the owner can mark alerts.

## Home, in this order
1. **Balance**, labelled as `clarify-dashboard-budget-status` defines, with the budget bar.
2. **Today**: how much is safe to spend, with days left. Hidden when `null`; at 0 it says nothing is left to spend safely.
3. **Coming up**: next three payments, with dates and cards.
4. **What changed**: up to three sentences: total against the same days of last month,
   the category that moved most, and anything unusual.
5. **Cards**: owed and due date. Hidden without cards.
6. **Recent activity**: four transactions and a link to all.
7. **Monthly note**. It loads when it comes near the screen.

The Cards block reads its payment from the cards themselves, because the summary leaves out
what is overdue.

Members of a wallet that hides its budget do not see 2, nor any gap where it was. Their bar comes
from the percentage in `/budgets/current`.

Home on a phone is always this month. The period selector is in Analysis and on the desktop
dashboard. A wallet that never had a transaction sees how to begin instead. When only the month
is empty, one small request tells the two apart, so nobody is greeted as new on the 1st.

## Analysis screen
Period selector, then: income against expenses with net and savings rate; spending per
day; categories with share and change; fixed against variable; top merchants; recurring
charges with their monthly total; cost of cards. Tapping any item opens Activity with
the matching filters, but for variable spending: Activity has no filter for it.

The report of the day and the note of the month are here too, with the button that writes them
again for the administrators who own the wallet.

Charts: spending per day as bars, categories as horizontal bars ordered by amount. No pie
with more than five parts. Each chart has a text summary for screen readers. Up to 31 days there is
a bar for each day, then for each week, then for each month, so that a finger can tell them apart.
The whole chart is one control: touch, mouse and arrow keys move through it, and the chosen bar is
written below it.

## Contract used: `GET /api/insights/summary?startDate&endDate`
```jsonc
{
  "period": { "startDate": "2026-12-01", "endDate": "2026-12-27", "timezone": "America/Santo_Domingo", "isCurrentMonth": true },
  "currency": "DOP",
  "cashFlow": { "income": 0, "expenses": 0, "net": 0, "savingsRate": null, "fixed": 0, "variable": 0, "count": 0 },
  "otherCurrencies": [{ "currency": "USD", "income": 0, "expenses": 0, "count": 0 }],
  "comparison": { "startDate": "", "endDate": "", "income": 0, "expenses": 0, "expensesChangePct": null },
  "categories": [{ "category": "food", "spent": 0, "sharePct": 0, "previous": 0, "changePct": null, "isUnusual": false }],
  "topMerchants": [{ "merchant": "", "spent": 0, "count": 0 }],
  "daily": [{ "date": "2026-12-01", "income": 0, "expenses": 0 }],
  "budget": { "total": 0, "spent": 0, "percentUsed": 0, "balance": 0, "balanceBasis": "budget" },
  "forecast": { "projectedExpenses": null, "safeToSpendPerDay": null, "reservedForFixed": 0, "daysLeft": 5, "status": "under" },
  "recurring": { "monthlyTotal": 0, "items": [{ "merchant": "", "amount": 0, "nextExpectedDate": "" }] },
  "upcoming": [{ "kind": "fixed", "label": "", "amount": 0, "dueDate": null, "cardId": null }],
  "cards": { "owed": 0, "limit": 0, "usePct": 0, "dueThisMonth": 0, "monthCosts": 0 },
  "recent": [],
  "unreadAlerts": 0,
  "needsReview": 0
}
```

`budget` and `forecast` are `null` outside the current month and when hidden. Lists may be
empty. `recent` holds the 4 latest transactions. A 404 on this address means an older server: show the existing figures instead.

Transactions list, new parameters: `type`, `category` (several), `minAmount`, `maxAmount`,
`creditCardId`, `currency`, `source`, `needsReview`, `sort` (`date`, `-date`, `amount`,
`-amount`). New in the response: `totals: [{ currency, income, expenses, net, count }]`.
Assistant, new event: `{ "type": "proposal", "transaction": { … } }`.

## Other decisions
- **Amounts.** `RD$` for Dominican pesos in both languages; `US$` in Spanish and `$` in English
  for dollars; others by symbol or code. Minus before the symbol. Spanish uses `es-DO`: `1,250.50`.
- **Dates.** Every period ends today in the wallet's timezone. While the server only has a default
  timezone, the app sends the device's, once.
- **Requests.** 20 seconds at most. When the profile cannot be loaded no page can, so one message
  with Try again and Sign out covers them all. The assistant's stream ends after 40 seconds of silence, because
  it can think for longer than 20. The launch screen waits only for the profile, the wallet and the
  list of wallets.
- **Exported pages.** The first draw in the browser is the same as the exported page. What the export
  cannot know (width, language, timezone, saved choices) comes right after, under the launch screen.
- **Alert switches.** The server obeys only the one for going over a limit, so only that one stays.
  It is in Plan, beside the limits.
- **Assistant.** The server answers only to the owner of a wallet. Members see why, without
  suggestions. Suggestions come from the summary, so a wallet without data has none. When a save gets
  no answer, the card says it may have been saved instead of offering to save again blindly.
- **Transaction help.** The sheets that explained "fixed" and "recurring" once are now a line of text
  beside each switch. Totals per day are gone from the day headings: the app would have had to add
  up amounts of days that are only partly loaded.
- **Sign-in.** One screen for phones and web. Claims that nothing supports were removed: security
  seals, a customer quote, sign-in with Apple, Microsoft, SSO or passkey, and a fingerprint animation.
- **Card colours.** Black or white text, whichever stands out more: at least 4.58:1 on any colour.
- **Old card links** (`/cards?card=…`) lead to the page of the card, `/cards/…`.
- **Content policy.** Report-only, as specified. No service collects the reports, so violations are
  read in the browser's console. The rule leaves out `/__/`, where Firebase keeps the page that
  Google sign-in opens in a frame. `connect-src` allows any `https:` address because the address of
  the API is a setting of each deployment.

## How to prove screens
A fake API and a fake signed-in session, in test code that is never part of the released
bundle. Each screen is rendered from the exported web app at 320, 360, 390 and 430 px wide,
light and dark, English and Spanish, in five states: loading, empty, normal, error and
extreme values (12-digit amounts, 60-letter merchants). Save the pictures as run evidence,
look at them, and fix what looks wrong before ticking the task.

`yarn e2e:build` exports the app with invented settings, and `yarn e2e` uses it: `e2e/flows.mjs`
follows the scenarios of the specs, and `e2e/screens.mjs` draws every screen and fails on anything
cut, too wide, too small to read or touch, on errors in the console and on broken accessibility rules.
They need Chrome, so CI does not run them; it runs types, lint, tests and the size of the entry script.

## Checklist for the final passes
Main figure clear in one second · nothing cut or overlapping at 320 px · touch areas 44 px ·
all five states · both languages · both themes · way back after a refresh · every amount
through the formatter · no request made twice · nothing usable that does nothing · labels
for screen readers.
