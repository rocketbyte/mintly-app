# Design — redesign-app-experience

## Where to look
`pictures/mockups.html` has every screen, in light and dark, green and blue. Open it in a browser. The PNG files beside it are
the same screens. They show the intended look with invented data; where they and this text differ, this text wins.
Screens without a picture (Settings, Alerts, reports, sign-in, introduction, forms) follow the same tokens and blocks.

## What we take from others
| Seen in | What they do | What we do |
|---|---|---|
| [Monzo](https://monzo.com/blog/how-we-built-the-new-home-screen) | Home is an overview and each block opens its detail. Early versions with everything at once were "overwhelming and confusing" to customers | Home answers "how am I doing?"; the detail is in Spending and Activity |
| [Copilot Money](https://help.copilot.money/en/articles/10671434-credit-card-payment-transactions) | Paying a card is not spending, because the purchases already counted | Already our rule; now each screen that needs it says so |
| [Smashing Magazine on filters](https://smashingmagazine.com/2021/07/frustrating-design-patterns-broken-frozen-filters/) | Applied filters above the results; the number of results on the apply button; never freeze the screen | The bar is what is applied; "Show 17 transactions" |
| [Baymard on filters](https://baymard.com/learn/ecommerce-filter-ui) | On phones, filters get their own layer, opened from a labelled button | One sheet per question |
| [SAP Fiori](https://www.sap.com/design-system/fiori-design-android/v26-4/components/filter-feedback-bar/usage) | A row of chips between the title and the list, each opening its options | The filter bar |

We take the patterns, not the look: no copied screens, logos, illustrations or names.

## Principles
1. **White first.** Colour marks the brand, a category or a state. Nothing else is coloured.
2. **One place, one name, one icon** on every device.
3. **One question at a time.** A sheet asks one thing. A screen has one main figure and one filled button.
4. **Show the result before asking to confirm it.**
5. **The rules of `restore-friendly-design` stay:** red once per block, no figure twice, a block with nothing to say is
   left out, and its list "Do not use".

## Tokens
All in `constants/theme.ts`. Measured contrast is in brackets; text needs 4.5 and icons and controls need 3.

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#FFFFFF` | `#0E1412` | the page and the bars |
| `card` | `#FFFFFF` | `#171E1B` | cards, with a hairline and no shadow |
| `field` | `#F5F8F7` | `#1D2622` | search, fields, the track of a segmented control |
| `track` | `#E6ECE9` | `#2B3632` | empty part of a bar |
| `hair` | `#E7ECEA` | `#26302C` | hairlines |
| `edge` | `#7C8A84` (3.6) | `#6E7D76` (3.9) | edge of a field or a checkbox |
| `ink` | `#16211C` (16.6) | `#EDF3F0` (15.1) | text |
| `dim` | `#5D6B65` (5.6) | `#98A7A0` (6.8) | secondary text |
| `accentFill` | `#0B8268` | `#4CC9A6` | filled button, chosen checkbox, bars |
| `onAccent` | `#FFFFFF` (4.8) | `#0C2A22` (7.5) | text and icons on it |
| `accent` | `#0A755E` (5.0 on `accentTint`) | `#4CC9A6` (6.9) | links, chosen filter and menu entry |
| `accentTint` | `#E6F5F0` | `#12302A` | behind a chosen filter or menu entry |
| `mint` | `#F1F9F6` | `#13231E` | the main block of a screen and Kualtico's note |
| `neg` / `pos` / `warn` | `#BE2F37` / `#17794A` / `#8A5A06` | `#E5797E` / `#55C98A` / `#E0A23A` | states |
| `rest` | `#A9B5AF` | `#55625C` | "The rest" |

`accentFill` and `onAccent` now differ by theme: in dark, a light green button with dark text is softer than a bright one with white
text. `accentSoft` and `mintEdge` go away. The drawn logo keeps the light values in both themes.

**If blue is chosen**, only these change:

| Token | Light | Dark |
|---|---|---|
| `accentFill` | `#2B66D9` (5.2) | `#7FA9F8`, with `onAccent` `#0E1B36` |
| `accent` | `#2459BE` (5.7 on its tint) | `#7FA9F8` |
| `accentTint` / `mint` | `#EAF1FE` / `#F3F7FE` | `#16233F` / `#131C2E` |

### Categories
New colours, farther apart. Only the listed ones change in dark.

| Category | Light | Dark | | Category | Light | Dark |
|---|---|---|---|---|---|---|
| Food | `#EF7433` | same | | Health | `#E0484E` | `#EB6A6E` |
| Groceries | `#3E9B45` | `#4DAF58` | | Entertainment | `#B04FC4` | `#C274D4` |
| Transport | `#3A82E4` | `#5B9AF0` | | Subscriptions | `#6F55E0` | `#9384F0` |
| Travel | `#58B7E8` | same | | Education | `#8A6A3A` | `#B08D57` |
| Shopping | `#EC74A6` | same | | Personal | `#C99A86` | same |
| Bills | `#12B5A2` | same | | Income | `#17794A` | `#55C98A` |
| Housing | `#E9A21B` | same | | Transfer, Other | `#7C93A8`, `#8C948E` | same |

Twelve colours cannot all be told apart by someone who is colour-blind: Bills and Shopping are the worst pair. So a colour never works
alone: the legend has the icon and the name, slices have 2 px between them, and the chosen one is written in the centre.

- **Tile:** the colour at 14% over the card (20% in dark). The icon is the colour mixed with 26% ink (20% white in dark). All pass 3:1.
- Several light values are under 3:1 on white. They are for bars, slices and tiles with a name beside them, never for text.

### Type
**Figtree** (open licence) replaces Inter: rounder and friendlier, and still serious. It has figures of equal width, and the five menu
labels fit at 320 px in both languages. Weights 400, 500, 600 and 700.

| Size | Use |
|---|---|
| 36/44 bold | the one main figure |
| 24/32 bold | page title, second figure |
| 17/24 semibold | block title |
| 16/24 | text, row names, amounts (semibold) |
| 14/20 | secondary text, filters |
| 12/16 | menu labels, chart axes |

Amounts always use figures of equal width. The digits of Figtree are narrower than Inter's: measure again the function that fits a long amount.

### Shape
Cards 20, sheets 24 at the top, buttons and fields 14, tiles 12, filters fully round. Padding 20 in cards, 16 at the page sides.
16 between blocks. Rows of 60, with a hairline between them. The only shadows are those of the Add button and of a menu that floats.

### Icons
**Lucide** (ISC licence): same 24 grid and round strokes that `components/icons` already draws, so only the paths change and no package is
added. Copy the paths of the icons in use, with the licence text beside them. Stroke 1.8, sizes 16, 20 and 22.
- The chosen menu entry and the category tiles fill the main shape with their own colour at about 20%. That is what makes them friendly.
- An icon has one meaning in the whole app. Every icon without a word beside it has an accessible name.

| Meaning | Lucide icon | | Meaning | Lucide icon |
|---|---|---|---|---|
| Home | `house` | | Period | `calendar` |
| Activity | `arrow-left-right` | | Category | `tag` |
| Spending, Budget | `chart-pie` | | Paid with | `wallet` |
| Cards | `credit-card` | | All filters | `sliders-horizontal` |
| Assistant | `message-circle` | | Sort | `arrow-up-down` |
| Kualtico's note, logo | the current leaf | | Every month | `repeat` |
| Recurring | `calendar-sync` | | Currency | `coins` |
| Expense, in Add | `receipt` | | Type | `shapes` |

Subscriptions keep `repeat` too, as in the mockup: on the tile and beside a name it says the same, that something comes back.

## Getting around
| Place | Has | Address |
|---|---|---|
| **Home** / Inicio | how the month goes | `/` |
| **Activity** / Actividad | every transaction | `/transactions` |
| **Spending** / Gastos | two tabs: **Month** (today's Analysis) and **Budget** (today's Plan) | `/analysis`, `/budget` |
| **Cards** / Tarjetas | cards, payments, loans | `/cards` |
| **Assistant** / Asistente | the chat | `/chat` |
| Alerts, Settings | bell and profile picture on phones; bottom of the sidebar on desktop | `/alerts`, `/settings` |

- Addresses stay, so links and saved places still work. `/analysis` and `/budget` both mark Spending as the current place.
- On desktop, the wallet sits under the logo, and theme and sign out move to Settings, as well as to the menu of the profile picture on phones.
- "Kualtico" is the app and who signs the note; the place where you ask is "Assistant".

### Add
The round button on Home, Activity, Spending and Cards, and "Add" at the top right on desktop, open the same question:

| Choice | Opens |
|---|---|
| Expense · Something you bought or paid | the transaction form, as expense |
| Income · Money you received | the same form, as income |
| Card payment · A payment you made to a card | what "I paid it" opens today; asks which card when there are several. Left out without cards |
| Credit card · To follow its balance and interest | the card form |
| Budget · How much you want to spend | Spending, Budget. Left out when there is a budget: it is edited there |

This is one tap more to add an expense. In exchange nobody has to know where each thing is created. The last choice is not remembered.

## Home
Same figures and same rules as `restore-friendly-design`, grouped:

| Block | Joins |
|---|---|
| 1. Spent this month | amount, budget bar, daily allowance, and the three figures that explain themselves. "Fixed" is now called "Every month" |
| 2. Income and what is left | the balance block, in one line |
| 3. To pay soon | the late or near payment, and "Coming up": three at most, the most urgent first and with its state in words |
| 4. Where it went | the donut and what changed |
| 5. Kualtico's note | the note, then up to two suggestions as rows |
| 6. Latest | three transactions |
| 7. Other currencies, linking the email | only when they apply, as today |

The period is chosen under the name of the wallet on phones, and beside Add on desktop. There it reads as its dates, "December 2026". On desktop: 1, 4 on the wide side; 2, 3, 5 on the
narrow one; 6 below, across both. The daily chart and the comparison move to Spending, Month.

The amounts of block 2 follow the existing rules about not repeating a figure. The number of requests does not grow.

## Filters
This is the part to get exactly right. One component, used by Activity on every size.

```
Phone                                         Desktop, one line
[ search ........................ ] [sliders] [ search ] [This month v] [Category v] [Type v] [Paid with v] Clear [All filters]
[This month v] [Category v] [Type v] [Paid with v]
68 transactions · RD$96,480 spent    Newest ^v
```

1. **Fixed places.** The four filters are always there, in that order. A filter that is in use changes its words and colour, never its place:
   "Category" → "Groceries" → "2 categories". So there is no second row of removable chips.
2. **Other filters in use** (amount, every month, recurring, needs review, currency) appear after the four, with a cross to remove them. "Clear" follows the last one.
3. **Clear** appears only when something differs from the start: this month, all, newest first. It returns to that, and leaves the search alone, which has its own cross.
4. **On phones the row scrolls sideways** and its last filter is cut by the edge, which shows that there is more. A filter in use is scrolled into view.
5. **Line of the result:** how many, how much was spent, and the order. When there is only income, how much came in. Each other currency on a line of its own.

**One filter, one question.** On phones a sheet; from 1024 px, a small menu under the filter that closes with Escape or a click outside.

| Filter | Choices |
|---|---|
| Period | This month, Last month, Last 7 days, and the others of today; Everything; Choose dates |
| Category | rows with tile, name, amount in that period and a checkbox; the ones with spending first, the largest first |
| Type | All, Expenses, Income, Card payments |
| Paid with | Anything, then each card by name and last digits. `add-monthly-expenses-view` adds Without cards and Any card |
| Amount | from and to |
| Order | Newest, Oldest, Largest, Smallest |

- **One choice** (period, type, paid with, order) applies at once and closes. **Several** (category) or **typed** (amount, dates) wait for the button.
- **The button says the result:** "Show 17 transactions". While counting it says "Show transactions" and still works. With zero it says
  "No transactions" and stays usable, because zero is an answer too. The count is `pagination.total` of the list request with a limit of 1, asked
  300 ms after the last change; an older answer never replaces a newer one.
- **The amounts by category** come from the summary of that period. Without them (Everything, or a failed request) the rows show only names.
- **All filters** is a list of rows: icon, name, and the current choice at the right. A row opens its question inside the same sheet, with a way back.
- The list stays visible, dimmed, while the new one loads. Filters are never blocked.

**Rows** on phones: tile, name, "Category · Paid with", and the amount. **Table** from 1024 px: Name, Category, Paid with, Date, Amount. Rows open the
same detail, and headings of Date and Amount change the order. The marks of every month, recurring and needs review stay beside the name. "Every month" and "Recurring" are two different marks
of the server (what the user calls fixed, and what is created again each month), so both keep a name, an icon and a filter.
The card is named; anything else is its account, or "Cash or account".

## Other screens
- **Cards:** the drawn card, what to pay and by when with "I paid it", use of the limit, then the rest as today. "I paid it" opens the same
  sheet as Card payment in Add. Only the most urgent card has the tinted block. A card is added with Add, so the title has no second plus.
- **Budget:** today's Plan inside the tab, with the new tokens. Changing tab with changes not saved asks what today's leaving asks.
- **Forms:** one column, the amount first and large, categories as tiles with their name, and the button always visible over the keyboard.
- **Settings:** grouped rows with icon, name, current value and arrow: Account, Wallet, Email and banks, Alerts, Look, Help.
  A row that can be changed opens a sheet with that one thing. Help opens the introduction, and members, who cannot link an email, do not have it.
- **Loading, empty and error** keep their current rules, with the new tokens.

## Risks
- Two places move at once (Plan and Analysis). Their old addresses work, and the first time Spending opens after the update one line says "Your plan is now here, in Budget". It is shown once, and only to an
  owner who already has a budget the first time Spending opens on that device: nobody else had a plan to look for.
- A new typeface can cut long amounts: the existing check at 320 px with 12 digits covers it.
- The entry script was about 1.5 kB from its limit when built with an empty cache, and still is. To stay there, Activity now loads when first
  opened, like the other pages, and so do the filter sheets and the lower blocks of Home: only Home and sign-in are in the entry. Measure
  with an empty cache: with a used one the same code can measure 3 kB less.
