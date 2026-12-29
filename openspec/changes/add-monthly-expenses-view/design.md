# Design — add-monthly-expenses-view

The formulas, contracts and examples are in the change of the same name in `mywallet`. The look is in `pictures/`, and in
`mockups.html` of `redesign-app-experience`, with invented data.

## Spending, Month
Order: the readings · If you don't pay · Month by month · Where it went · Every month · the rest of today's Analysis.
"If you don't pay" goes second only in the reading With interest; in the others it goes after Every month. On desktop it leads the narrow column.

### The three readings
The period of this block is always one calendar month. When the period of the page is not one (last 7 days, last 90 days), these blocks and Every month show
the month of its last day, and their title names it.

| Reading | Large figure | Rows |
|---|---|---|
| **All** | `expenses`, "The same total as on Home" | Without cards, On cards |
| **Without cards** | `withoutCards.total` | how many expenses, and the share of the total |
| **With interest** | `withInterest`, "Includes an estimate" when `ifUnpaid` is not 0 | Without cards, On cards, Interest charged, If you don't pay (one row per card) |

- All is chosen on opening, so the first figure is the one on Home. The choice of a reading and of a month is kept in memory until the app
  closes, the page is loaded again or the user signs out; a new period of the page drops the month.
- "The same total as on Home" is only said when Home shows that same month.
- A row opens its transactions in Activity, with the same total. An interest row opens its card.
- With payments to cards in the month: "You also paid RD$15,000 to your cards. It is not added: those purchases already count."
- With `bankCharges`: "Includes RD$420 of interest that your bank reported", under On cards.
- With `charged` unknown: the row says "Not known: the card was added later", without an amount. With `isPartial`: "Without the cards added later".
- Without cards registered: no readings, only the total, and one line that offers to add a card to follow its interest
  (the offer is not for members).
- An estimate has a hollow dot and the word "estimate". What was charged has a full dot.

### Month by month
Six stacked bars: Without cards, On cards, Interest, in `chart1`, `chart2` and `chart3`, with 2 px between parts. The chosen month at full strength, the
others at 45%, and the total of each month below it. Choosing a bar changes the month of the readings and of Every month, and their
title names it; the period of the page stays, because it only offers this month and last month by name. From there, a row opens Activity with the dates of that month. The interest part is never under 2 px when it is not zero.
A month with unknown interest has no interest part, and its description says so.
The six months end with the month of the page, and stay the same while another of them is chosen.

| Token | Light | Dark | With a blue brand (light / dark) |
|---|---|---|---|
| `chart1` | `#0B8268` | `#4CC9A6` | `#2B66D9` / `#7FA9F8` |
| `chart2` | `#6F9BE8` | `#6F8FE8` | `#1FAE9E` / `#1FAE9E` |
| `chart3` | `#E9A21B` | `#D28E05` | same |

Two of them are under 3:1 on white, so the legend and the amounts in the rows above are required, not optional.

### Every month
Total, "RD$39,733 paid · RD$2,850 still to come", and the list: tile, name, "Paid Dec 1" or "Usually on the 5th", amount. Those still to come go last.

## If you don't pay
For one card its name is in the title; with several, a choice of All cards or one, starting with all.
- **Chart:** what is owed after each statement, in two lines, Pay nothing (`chart3`) and Pay the minimum (`chart1`), each with its name at its end. The axis starts at zero.
  Pay all is not drawn: a line on zero says little.
- **Table:** Pay all, Pay the minimum, Pay nothing; interest and fees, and what is still owed. It is also the text for a screen reader.
- **Closing sentence:** what to pay, by when, to add no interest. When it is overdue: "Pay today to stop adding interest". With a loan on the
  card: "The loan keeps its own interest: RD$950.63". With several cards, one line for each. "Overdue" is also a due date that has passed.
- The start of the chart ("Now") is what the cards owe today. Amounts too long for the table are shortened, with the exact one for a screen reader.
- Under the title: "Estimate without new purchases". The information icon explains the assumptions of the server's design.
- On the page of a card it replaces "Expected on your next statement", with the amount of the next statement in its first line. "Compare" goes to it.

Tone: it informs, without blame. No red here: nothing is wrong yet.

## States
Each block loads and fails by itself, with Try again. The projection is asked for when it comes near. Members see everything, without the buttons to pay or add.

## Size of the first page
The entry scripts stay under `scripts/entry-size.json`, measured with an empty Metro cache. For that, the words of this change and of the
card pages are in `lib/i18n/messages/later.*.ts`. `lazyPage` and the sheets load them together with their own code.
