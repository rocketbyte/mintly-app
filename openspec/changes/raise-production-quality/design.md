# Design — raise-production-quality

## Decisions
1. **Mobile first, one system.** Every colour, size and space comes from a token. Below
   768 px the new layout applies; from 768 px up the current structure stays.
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

Text and icon colours, measured at 4.6:1 or better on page, card and tinted backgrounds:

| Token | Light | Dark |
|---|---|---|
| accent (also the button fill, white text) | `#0B7956` | `#3FBF8F` as text; fill stays `#0B7956` |
| positive | `#187A46` | `#1FA05C` |
| negative | `#C23339` | `#D55F64` |
| warning | `#94610A` | `#C07E0D` |
| info | `#3268BD` | `#5284D2` |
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
| One daily or monthly report | Analysis |

## Home, in this order
1. **Balance**, labelled as `clarify-dashboard-budget-status` defines, with the budget bar.
2. **Today**: how much is safe to spend, with days left. Hidden when `null`; at 0 it says nothing is left to spend safely.
3. **Coming up**: next three payments, with dates and cards.
4. **What changed**: up to three sentences: total against the same days of last month,
   the category that moved most, and anything unusual.
5. **Cards**: owed and due date. Hidden without cards.
6. **Recent activity**: four transactions and a link to all.
7. **Monthly note**.

Members of a wallet that hides its budget do not see 2, nor any gap where it was.

## Analysis screen
Period selector, then: income against expenses with net and savings rate; spending per
day; categories with share and change; fixed against variable; top merchants; recurring
charges with their monthly total; cost of cards. Tapping any item opens Activity with
the matching filters.

Charts: spending per day as bars, categories as horizontal bars ordered by amount. No pie
with more than five parts. Each chart has a text summary for screen readers.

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

## How to prove screens
A fake API and a fake signed-in session, in test code that is never part of the released
bundle. Each screen is rendered from the exported web app at 320, 360, 390 and 430 px wide,
light and dark, English and Spanish, in five states: loading, empty, normal, error and
extreme values (12-digit amounts, 60-letter merchants). Save the pictures as run evidence,
look at them, and fix what looks wrong before ticking the task.

## Checklist for the final passes
Main figure clear in one second · nothing cut or overlapping at 320 px · touch areas 44 px ·
all five states · both languages · both themes · way back after a refresh · every amount
through the formatter · no request made twice · nothing usable that does nothing · labels
for screen readers.
