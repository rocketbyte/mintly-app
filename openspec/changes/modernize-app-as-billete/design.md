# Design — modernize-app-as-billete (app)

## Where to look
`pictures/mockups.html` has the main screens, in light and dark, and in green and indigo. Open it in a browser. The PNG files beside it are the same screens, and `pictures/result/` has those of what was built, with the invented data of the tests.
They show the intended look with invented data; where they and this text differ, this text wins. Screens without a picture follow the same tokens and components.

## 1. Which UI kit
Asked for: a modern kit that covers the menu, the side panel, tabs, dialogs and the rest, on phone and web. This app is Expo with react-native-web, and its website is the version in use.

| Option | Phone and web | Cost in the first download | Verdict |
|---|---|---|---|
| [HeroUI Native](https://heroui.com/en/docs/native/getting-started/quick-start) | its own guide says it is "currently not recommended for web use" | – | no |
| Tamagui | yes | 107 kB for nine components | no: too heavy, and its own way to write styles |
| React Native Paper | yes | not measured | no: it looks like Material, that is, like Google |
| [rn-primitives](https://rnprimitives.com), the base of React Native Reusables | yes; Radix on the web | 84 kB for seven components | not as a package |
| **shadcn/ui as the model, on our own components** | yes | **about 0** | **chosen** |

Sizes measured on 2026-12-30, minified and gzipped, without React or react-native-web. The first download is limited to 680 kB and has about 6 kB left, and the sheet, the buttons and the cards are in it.

**What "as the model" means:** we copy the anatomy, the states and the behaviour of each component, and draw it with `components/primitives` and our tokens. That is how shadcn/ui is meant to be used: its code is
copied and owned, not installed. Our components already have the hard part: focus, Escape, Back, screen readers and reduced motion. No package is added.

| shadcn/ui | Here | What changes |
|---|---|---|
| Sidebar | `Sidebar` | the wallet on top, a raised entry for the current place |
| Sheet, Drawer | `Sheet` | from the bottom on phones, **side panel** on computers |
| Dropdown Menu, Popover | `Sheet` with `anchor` | new shape and shadow |
| Alert Dialog | `Sheet` in the middle | only to confirm something that cannot be undone |
| Tabs, Toggle Group | `Segmented` | one component for both, with a marker that slides |
| Card, Button, Badge, Input, Switch, Slider, Progress, Table | the same | new tokens and states |
| Skeleton | `Skeleton` | the shapes of section 6 |
| Tooltip | what explains a figure | opens with the keyboard too |

## 2. Colour
**Three roles, so that green can mean something:**

1. **Neutral** for everything by default: page, cards, menu, filters, links, icons.
2. **Brand green** only for the logo, the main action of a screen, the icon of the current place and what is switched on. In its dark tone, the main block.
3. **Violet** for what the assistant writes. **Amber** for interest: solid when it is calculated, striped when it is projected.

Measured contrast is in brackets; text needs 4.5, and icons, controls and edges need 3.

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#F5F6F8` | `#0D1014` | the page |
| `card` | `#FFFFFF` | `#171B21` | cards, bars, sheets |
| `field` | `#F1F3F5` | `#20252D` | fields and figures inside a card |
| `sel` | `#ECEEF2` | `#272D36` | track of tabs, soft button, current place |
| `track` / `hair` | `#E4E7EC` / `#ECEEF1` | `#313843` / `#242A33` | empty bar, placeholder / line between rows |
| `edge` | `#7D8694` (3.7) | `#707A89` (4.0) | edge of a field or a checkbox |
| `ink` | `#131820` (16.5) | `#EEF1F5` (16.8) | text, links, chosen filter |
| `dim` | `#596273` (5.3) | `#9BA5B4` (5.6) | secondary text |
| `accentFill`, `onAccent` | `#0B7A57`, `#FFFFFF` (5.3) | `#3CC494`, `#06251A` (7.4) | main button, switch on |
| `main` | `#103F32` | `#143C31` | the main block |
| `onMain`, `dimMain` | `#FFFFFF` (11.8), `#B9D3C9` (6.0) | `#FFFFFF` (12.2), `#A9C9BD` (5.5) | text on it |
| `negMain` | `#FFB4AE` (7.0) | same (7.2) | over the budget, on it |
| `ai`, `aiTint` | `#5B4BC4` (5.6), `#F0EEFB` | `#A89BF5` (6.6), `#221F38` | the assistant's note |
| `neg` / `pos` / `warn` | `#C2323B` / `#14784B` / `#8F5A00` | `#F08A8F` / `#4FCB8E` / `#E9AE4A` | states (all 4.7 or more) |
| `chart1`, `chart2`, `chart3` | `#0B7A57`, `#5B8DEF`, `#E79A18` | `#3CC494`, `#7AA2F2`, `#E0A02E` | without cards, on cards, interest |

- On the main block every token has another value (`lightMain`, `darkMain`), so a component inside it needs nothing of its own. The filled button is white there.
- `raised` is the chosen part of a track, and `rest` the small categories together. `posBg` and `warnBg` stay for the notices. The kind of notice for information is neutral.
- `accentTint` and `mint` go away. Links are `ink` in bold with an arrow, not green.
- `chart3` has 2.3 on white, so its name and amount are always beside it, as today.
- **Categories** keep their colours. On the main block they use their dark values, all 3.8 or more there.
- **Icons of cards** in lists are a small drawing of the card in its own colour, so that each one is recognised at a glance.

**Green is the choice of the owner** (2026-12-30): it says money and keeps what people already know. Indigo stays in the mockups only as the alternative that was compared: `accentFill` `#4A4FD6` / `#A3A7FF`, `main` `#23266B` / `#23265C`, and the assistant takes the green.

## 3. Type
**Manrope** (open licence) replaces Figtree: soft curves, more serious figures, and equal widths for amounts. Its letters are a little narrower, so the five menu names still fit at 320 px.
Three weights: text is 500, names 600, titles and amounts 700. Nothing uses 400, so it is not shipped.

As published it weighs 98 kB per weight, against 40 today. It ships cut to the Latin letters, figures and signs in use: 31 kB per weight, 92 in all against 161 today. Keep `tnum` and `kern`, and the licence beside the files.
Sizes stay, except the main figure, 38/46 with tighter letters, and the title of a page, 26/32. Measure again the function that fits long amounts.

## 4. Shape and depth
- Cards 24, sheets and panels 28, buttons and fields 16, tiles 14, filters fully round. 20 inside a card, 14 between blocks on phones and 16 on computers.
- **Depth instead of borders.** Light: a soft shadow under cards. Dark: no shadow, a hairline and a lighter surface. Floating things have one larger shadow.
- **States of everything that can be pressed:** normal, hover (web), pressed (slightly smaller, 98%, and at once), focus (a ring of 2 px in `ink`), busy and disabled.
- Tapping stays at 44 or more. The Add button is a rounded square of 58.
- **Amounts are written in one way everywhere**, with the currency sign and separators, also in what the server or the assistant writes. Today a suggestion can say `RD$2503.00` beside `RD$2,503.00`.

## 5. Menu, panels and tabs
- **Computer:** the sidebar sits on the page, without a line. The current place is a white, raised entry with its icon in green.
- **Side panel:** from 1024 px, the detail of a transaction, its form, a card's form, a payment and Add open at the right, 440 wide, 12 from the edges. The page stays behind, where it was.
  Filters stay as small menus under their button. Confirming a deletion, and leaving something typed, is a dialog in the middle, also on the web, where it was the browser's own window.
- **Phone:** the same content in a sheet from the bottom, which closes by dragging it down.
- Only how it opens changes. Its address, Back, Escape, focus and unsaved changes work as today.

### Movement
| What | Phone | Computer | Time |
|---|---|---|---|
| Change of place | the pages shift slightly in the direction of the tab and fade | fade only | 200 ms |
| Tabs inside a page | the marker slides and the content fades | the same | 200 ms |
| Sheet or panel | rises, and follows the finger | enters from the right | 250 ms, 200 to leave |
| Figures and charts | bars and donut grow once, the first time | the same | 400 ms |

- The shift and the fade are already in the navigator the app uses (`animation: 'shift'` and `'fade'`). Only opacity and position move, so it stays at 60 frames a second.
- **Never wait for a movement.** The new page answers touches from its first frame, and tapping another place in the middle goes there.
- With reduced motion nothing slides or grows: things change at once.

## 6. Loading
Most screens already have placeholders. What is missing is the same rule everywhere.

1. **Same shape.** Each block has its placeholder beside it in the code, with its height and its parts: the donut is a ring, a row is a tile with two lines. Nothing moves when the data arrives.
2. **Quiet when it is quick.** The place is reserved at once and its shapes appear after 200 ms. [Nielsen Norman Group](https://www.nngroup.com/articles/skeleton-screens/) advises against placeholders for waits under a second,
   because the flash is annoying; 200 ms is our middle point, so that nobody looks at an empty page either.
3. **What is known stays.** The title, the menu and the period are never placeholders. When changing the period or refreshing, the former figures stay, dimmed, until the new ones arrive.
4. **Each block on its own.** One that fails shows its message and Try again, and the rest works.
   Something above the list, such as the notice of what waits for a look, comes with the list or not at all until the next visit.
5. **Long waits talk.** After 10 seconds, a line says that it is taking longer than usual.

| Place | Today | After |
|---|---|---|
| Opening the app | logo with a spinner | logo, then Home with its placeholders |
| Home, Spending, Cards, a card, Budget, Alerts, reports | placeholders of approximate shape | the exact shape |
| Page whose code is loading | one generic placeholder | that of the page |
| Activity, more rows at the end | spinner | three rows |
| Payment planner, new amounts | spinner | the former amounts, dimmed |
| Settings, wallet and members | some without a placeholder | rows |
| Buttons that are saving | spinner in the button | stays: it is one small thing |

A gentle light crosses the placeholders, all at the same time. With reduced motion they are still.

## 7. Fast
| Measure | Limit | How it is checked |
|---|---|---|
| Changing to a place already visited | content in the first frame | flow test |
| Changing to a new place | its placeholder in the first frame | flow test |
| Movement of the page while loading (CLS) | 0.1 | browser test on each page |
| First download | 680,000 bytes, as today | `yarn size` |
| Requests when opening Home | five, as today | existing test |

- **Prepare what comes next.** When Home has been still for a second, the code of the other four places loads. The data of a place is asked for when the finger or the pointer reaches its button, not before, so opening Home costs the same.
- **Not done: saving figures on the device** to show them at the next start. It would be faster, but it leaves financial data on a shared computer, and `raise-production-quality` forbids it.

## 8. Colour of a card
One component on phone and web, opened from the card's form:

1. **The card, live**, with its name and digits.
2. **24 colours** in a grid, each with a name for screen readers. They include light ones, for cards that are really white, gold or pink.
3. **Another colour:** a slider of hue and one of tone, and a field for the code (`#6D3FC0`). The sliders are the ones the app has: finger, mouse and arrow keys.

Each choice goes to the form at once, which shows it too; the button only closes. As every other field, it reaches the server with Save, and closing the form with changes asks first.

```
#1F2937 #475569 #2B4C9B #1D6FD1 #0E7490 #0F766E    #9F1239 #BE185D #A21CAF #6D3FC0 #4338CA #7C5A3C
#0B7A57 #4D7C0F #A16207 #B45309 #C2410C #B91C1C    #B08D3C #8E9AAB #F2C14E #9ED8C6 #F4B6C6 #E9ECF1
```
- The text on the card is black or white, whichever reads better: `inkOn` already does it for any colour.
- **The shine** of the card goes from its colour towards the side away from its text: darker under white text, lighter under black. So it never makes it harder to read. The lowest contrast of the 24 is 4.9.
  With a shine to both sides, eight of them fell under 4.5.
- The server already stores any `#RRGGBB`, and older cards keep their colour. A new card proposes a colour that no other card of the wallet has.
- `reanimated-color-picker` was considered and left out: two sliders do the same without a package.

## 9. Interest: calculated and projected
All figures come from `cardInterest` of the server. The app adds nothing.

**Spending, Month, With interest:** a block, "Interest on your cards":
- Two figures side by side. **Calculated**: certain in this month. **Projected**: if what was spent is not paid.
- One row per card, the nearest payment first: its drawing, what is owed, by when to pay, and each charge with its date and amount.
  What it charged already this month is a line of the same row, with the solid mark.
- A line that says what paying on time avoids: `total − evenIfPaid`, which the server gives. When something can no longer be avoided, it says how much.
- Below, in small letters: the date of the estimate, that it assumes no new purchases, and that what is charged in January is not added to December.

**On the page of a card and in Cards:** the same two figures for that card, with their dates. The 12 months of "If you don't pay" stay below.

| Case | What it shows |
|---|---|
| No cards | the block is left out |
| `projected` is `null` (older month) | only Calculated |
| `projected.total` is 0 | "Nothing to pay in interest if you keep it like this" |
| `charged` is `null` | "Not known", as today |
| Overdue | a line in red, "Overdue since Dec 20", and what is charged in any case |
| A card added later, so that a month is not whole | in Cards and on the card, "Not known" for a card without an amount, as the server does not say which one it is |
| Purchases after the closing | "RD$3,000 more goes to the bill of January 20" |
| **A server without `projected`** | the block shows only Calculated, without an error |

The last row is a lesson: the monthly expenses went live before their server and showed "This no longer exists". A part of the app that the server does not have yet is left out, and that message is kept for things that were really deleted.

## 10. Agents, in Settings
"Access for agents": the address to copy, the keys with their last use and expiry, Create key and Remove. A new key is shown once, with Copy and the steps for Claude Code. It says that an agent can only read,
and that whoever has the key can read this wallet. The key is not kept in the app's memory after closing, nor on the device.

The design of the server names the addresses but not their JSON. The app expects this, and **the server part must be built to match**, with `Authorization: Bearer <key>` at `<API>/api/mcp`:

| Request | Body | Answer |
|---|---|---|
| `GET /api/agent-keys` | | `{ "agentKeys": [{ "id", "name", "lastFour", "createdAt", "lastUsedAt", "expiresAt" }] }`; `lastUsedAt` is `null` until it is used |
| `POST /api/agent-keys` | `{ "name", "expiresInDays" }`, 30, 90 or 365 | `{ "agentKey": { … }, "key" }`; `key` only here |
| `DELETE /api/agent-keys/:id` | | any 2xx |

- With five keys that still work, Create key is off and says why.
- A 404 means that the server does not have it yet: Settings leaves the section out, and its address says "Not available yet".
- On the web Copy uses the clipboard; on phones it opens the system's own sheet, which offers to copy, so that no package is added.

## Risks
- **Contrast between the strong block and the rest** may be too much for some. It is one token, and the mockups let the owner judge it before building.
- **A second change of look in a few days.** Places, names and order do not move, so nobody has to learn again.
- **The first download has about 6 kB left.** The colour component, the interest block and the page for agents load when they are opened. Measure with an empty cache.
  A module that two later pages import by name also ends up in the first download. So the pages take the forms of a card and the payment planner from the code of the sheets (`components/Sheets`),
  and "If you don't pay" and the assistant's notes load on their own. Result: 678.5 kB.

## Sources
[HeroUI Native](https://heroui.com/en/docs/native/getting-started/quick-start), [rn-primitives](https://rnprimitives.com), [Nielsen Norman Group on skeleton screens](https://www.nngroup.com/articles/skeleton-screens/),
[Expo Router tabs](https://docs.expo.dev/router/advanced/tabs/), [Billet, of BHD](https://acento.com.do/economia/centro-financiero-bhd-lanza-fintech-primera-entidad-de-pago-electronico-9090176.html).
