# Design — restore-friendly-design

## Where to look
- **The look to return to:** `pictures/` here, and the code at commit `b8cf891`, for example
  `git show b8cf891:components/dashboard/MobileDashboard.tsx` and
  `git show b8cf891:components/charts/DonutChart.tsx`. Take proportions, order and colour from it,
  not code: it had hand-written colours, amounts always in `$`, text of 9 px and no error states.
- **What to build on:** the current `components/primitives`, `constants/theme.ts`, `useInsights`,
  `useMoney` and the pages of `raise-production-quality`.

## Principles
1. **A calm friend, not a control panel.** The first screen says how the month goes, in words a
   person would use. Detail is one tap away.
2. **Colour belongs to the categories.** Mint is the paper, ink is the text, and the category colours
   carry the life of the screen: tiles, budget bar, donut, sliders.
3. **Bad news without alarm.** Red marks one thing per block: the word or the small label that says
   what is wrong. It never fills a card, never colours a large figure, and never an ordinary expense.
4. **Nothing twice.** An amount appears once per screen, except in the detail of what was tapped and
   in the centre of the donut, which says what the ring adds up to.
5. **Relevant or absent.** A block with nothing to say is left out, without a gap or a zero.

## Look
All values live in `constants/theme.ts`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `accentSoft` (new) | `#0C8A62` | `#3FBF8F` | bars, chart line, active dot. Never under or as text: white on it is 4.35:1 |
| `accentFill`, `accent` | stay | stay | buttons, links and any text |
| `mint` (new) | `#E7F5EE` | `#10231C` | the surface of what Mintly writes |
| `mintEdge` (new) | `rgba(12,138,98,0.16)` | `rgba(63,191,143,0.28)` | its border |
| `rest` (new) | `#A9B5AF` | `#55625C` | "The rest" in the donut and the bar |
| `bg` | `#F2F8F5` | stays | the paper under the cards, a little greener |

- **Shape:** cards 24, controls 14, tiles 12. Card padding 20. 12 between cards, 24 before a new group.
- **Depth:** the hairline plus one very soft shadow (`0 1px 3px`, 3% black). None in dark.
- **Type:** Inter. Labels in sentence case. Figures in the same family with tabular digits.
- **Category tiles:** the drawn icon in the category's colour on its tint, 40 px. In dark, the tint
  is the colour at 18%.
- **Lists** sit in one rounded card per day or group, with hairlines that start after the tile.
- **Income** is green with `+`. Expenses are ink with `−`.
- **Buttons:** one filled button per screen at most. The rest are quiet text or a soft mint fill,
  not outlined boxes across the whole width.
- **Motion:** the donut draws once in 250 ms, bars grow, a pressed card dims. None with reduced motion.

### Do not use
These make an app look generated. A review that finds one of them fails the task:
- sparkles or stars as the sign of the assistant or the brand, robots, magic wands
- emoji or text symbols as icons, arrows drawn as text inside links
- gradients, glass, blur, glow, coloured shadows, purple as an accent
- small uppercase labels with wide spacing, monospaced figures
- a grid of equal cards with one number each; a card inside a card
- a coloured stripe on one side of a card
- a big icon in a circle over centred text as an empty state
- badges on everything; a badge is only for a state that needs action
- "AI-powered", "smart", "insights at a glance", exclamation marks, or praise that the data does not support

**Mintly's mark** is a mint leaf: one simple drawn shape with a central vein, in the icon set, white on
`accentFill`. It replaces the star in the logo, the note, the Assistant tab, the chat and the web
favicon. Look at it at 16 px before accepting it.

## Getting around
One list of destinations feeds the sidebar, the bottom bar and the phone's menu, so that none can
be forgotten in one of them.

**Bottom bar** (under 1024 px), icon and label: **Home · Activity · Cards · Plan · Mintly**.

**Add** is a round button above the bar, at the right, on Home, Activity and Cards, with the
page leaving room under its last row. It opens the current sheet. On Cards it still adds a
transaction; adding a card stays in that page's header. Members do not see it.

**Top bar of Home:** wallet, bell with its count, and the profile picture. The picture opens
the **menu**, a sheet with Analysis, Alerts, Settings, light or dark, and Sign out.

| Destination | Desktop | Phone |
|---|---|---|
| Dashboard, Transactions, Cards, Plan, Assistant | sidebar | bar |
| Analysis | sidebar | menu, and "See analysis" under the donut |
| Alerts | sidebar | bell, menu |
| Settings, theme, sign out | sidebar | menu |

Every feature has its place on a phone:

| Feature | On a phone |
|---|---|
| Dashboard for any period | Home |
| Transactions: search, filters, totals, add, edit, delete, review | Activity |
| Cards: add, edit, loans, today's balance, payment choice | Cards |
| Budget, limits, lock, over-budget alert, people with access | Plan |
| Assistant and its proposals | Mintly |
| Analysis, monthly note, daily report and its suggestions | Menu, and links on Home |
| Alerts | Bell and menu |
| Wallet switch | Home |
| Settings, linked email, bank senders, language, currency, theme, sign out | Menu |

Addresses do not change. `/cards` becomes a section; `/cards/[id]` still sits over it and goes back
to it. On desktop the assistant is also called Mintly.

At 320 px the five labels must fit at 12 px in both languages: Inicio, Actividad, Tarjetas, Plan, Mintly.

## Home and dashboard

### Order on a phone
1. **Period**, as the title: "December 2026" with a small down arrow. It is the choice shared with
   Analysis and the desktop.
2. **A payment that is late or due within 3 days**, one line: "Visa Gold, 18,420 before Wednesday".
   It opens the card. Only the most urgent one, and only of cards: a fixed expense is charged by itself.
   The summary only has payments still to come, so the late ones are read from the cards.
3. **Spent**
   - "Spent this month", the amount, and "of RD$120,000" beside it in a smaller size.
   - The budget bar. Its length is the budget used. It is divided by category colour, in the order of
     the donut. Past 100% it is full, keeps its colours, and the label "RD$13,085 over budget"
     appears below, in red.
   - "You can spend RD$820 a day for the 5 days left", or that nothing is left.
   - Three figures in a row: **By month end**, **Daily average**, **Fixed**. Each opens its explanation.
4. **Balance**: labelled as `clarify-dashboard-budget-status` defines, then income and, when it differs,
   income minus expenses. The expenses stand just above, in block 3, and are not repeated. Card interest included in it is said in one line.
   An amount that block 3 already says is left out, and the next one leads: the amount over budget; income minus
   expenses in a month without income, which is only what was spent; what is left before the first expense, which
   is the budget itself; and what is left on the last day, when it is what can be spent today. An income of zero
   is not shown. When nothing remains, the block is left out.
5. **Mintly's note** of the month on screen, on the mint surface, up to four lines and then "Read all". Actions: "Ask about
   this", and write again for those who can.
6. **Where it went**: the donut, then one sentence of what changed, then "See analysis".
7. **Suggestions**
8. **Coming up**: the next three payments, without the one of block 2.
9. **Latest**: four transactions and "See all".

Other currencies, linking Gmail and the welcome of a new wallet stay as they are. Linking Gmail goes after block 1.

`budget` and `forecast` are `null` outside the current month: block 3 then shows only the amount and
the fixed figure, and blocks 2 and 8 are left out. No figure is worked out in the app to fill the space.

A member of a wallet that hides its budget sees the bar and its percentage, without limits, the
amount left or the daily allowance. The server says at most 100%, so a full bar reads "The whole budget is used".

### Desktop
From 1024 px, the same blocks in this arrangement, not a row of number cards:

| Wide column | Narrow column |
|---|---|
| Spent, with the daily chart under it in the same card | Balance |
| Where it went: donut, and the list with each limit beside it | Mintly's note |
| Latest | Suggestions, Coming up, Cards |

Analysis and Cards use two columns when they fit, instead of one narrow one in the middle.

### Donut
- Up to five categories with 3% or more, largest first; everything else is one neutral slice, "The
  rest" / "Lo demás". With one category it is a full ring.
- Its colours are the category colours. 2 px of card colour between slices. 148 px, ring of 20.
- The centre says the total spent, without cents. The legend beside it has colour, name and percent.
- Choosing a slice or its row puts that category, its amount and its percent in the centre, and
  dims the others. Choosing again goes back. The row then offers "See transactions".
- Below 390 px, or with large text, the legend goes under the ring: beside it, words such as
  "Subscriptions" would break.
- For assistive technology the ring is hidden and the legend is the control.
- It never shows shares of the budget: that is the bar's work.
- "The rest" is the total minus the slices shown, counted in cents. This, its percent, and what is left or over of an
  amount shown beside it are the only sums the app makes, all in cents. One tested function gives the slices to the donut and to the bar.
- Analysis uses the same donut above its full list.

### Suggestions
They come from the latest daily report whatever the month on screen, most urgent first, at most three: icon of its category
or urgency, title, and two lines of text. Tapping opens the report. Urgency is said with the
icon and, only when urgent, with a word in red. If the report is older than yesterday its date is shown.
Without suggestions, the summary of the report takes their place; without a report, one line says
that Mintly writes the first one after a day with activity. Those who can may ask for a new one.
If the request fails, the block says so and offers to try again; the rest of the page stays.

### Requests
The first screen is drawn from the summary alone. Three things in it are not in the summary and load beside it,
without holding the page: the email link, the daily average, and the cards, for late payments.
The note and the report load when their blocks come near; the note is near on most phones. So
the limit of three requests in `raise-production-quality` becomes five, never one twice: see
the `app-quality` delta. Returning within a minute repeats none.
Entry scripts stay under the limit of `scripts/entry-size.json`; do not raise it. Every page but Home, Activity and
sign-in loads its code when it is first opened, Settings and Alerts too.

## Daily chart
Bars with rounded tops in `accentSoft` at 35%, today and the chosen day at 100%, and a thin line at the
daily average when the server gives it. Never black bars.

## Plan
1. **Budget of the month**: amount, bar and what is left, as in block 3 of Home. Tapping the amount
   edits it. The lock is beside it.
2. **Limits**: for each category its tile, name, spent of limit, and a slider in its colour. A mark on
   the track shows what was spent. Tapping the limit lets the user type an exact one.
   - The slider ends at what is still free of the budget, and moves in steps of a round number near 1% of
     it (1, 2 or 5 × a power of ten).
   - "Usual: RD$14,200" offers the average of the last three months, as today's form does.
   - Categories without a limit are folded under "Add a limit".
3. A bar at the bottom appears with the first change: how much is still free, Undo and Save. One save
   sends everything, and a failure keeps the changes. Leaving with changes asks what to do
   with them, also with the browser's Back, when changing wallet, signing out anywhere or closing
   the browser tab. The changes are kept outside the page, so they last until that is answered.
4. Alerts and people with access, as now.

The slider is one primitive: touch, mouse, arrow keys, Home and End; 44 px to touch; it says its value in
money. Dragging it must not scroll the page. `BudgetSheet` goes away once nothing uses it.

## Cards, Activity, Mintly and the rest
- **Cards:** the drawn card leads, larger, in its own colour, without gradient, on the paper and not inside
  another card. Then what to pay
  and when, then the choice of how much. The total of all cards goes above, in one line of text.
- **Activity:** one rounded card per day; totals in one line of text under the filters.
- **Mintly:** the leaf, "Hi, Ana. What do you want to know?", and up to four questions, one per line,
  from `lib/chat-suggestions.ts`. After the first message they become the row above the input. "Ask about
  this" opens the chat with the question written, not sent.
- **Empty states:** one sentence at the start of the block, and the action. No icon in a circle.
- **Sign-in, introduction, Alerts, Settings, reports:** the new tokens, the leaf and the list above.

## Words
Short, warm and exact, in English and Spanish. "By month end", not "Projected expenses". "The rest", not
"Miscellaneous". Money first, then what it means. Neutral when money is short: it says what is
left to do, and never blames.

## Checklist of a finished screen
Compare with `pictures/`: as warm, and clearer · one main figure · one red mark at most per block ·
nothing of "Do not use" · nothing cut at 320 px with a 12-digit amount · light and dark · both
languages · loading, empty, error, member, other currency · every destination in two taps.
