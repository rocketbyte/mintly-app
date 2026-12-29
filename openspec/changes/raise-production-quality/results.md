# Results — raise-production-quality

Measured on the exported web app with the fake API (`node e2e/measure.mjs`), before and after.

| | Before | After |
|---|---|---|
| Scripts before the first page, compressed | 840,065 bytes | 669,739 bytes (20% less) |
| Data requests to open Home, after profile and wallets | 10 | 3 |
| Data requests on returning to Home within a minute | — | 0 |
| Activity with 1,000 transactions: most rows in the page | 101 | 39 |
| Activity: components drawn while scrolling through all of them | 456,455 | 36,815 |

`scripts/entry-size.json` allows 680,000 bytes; `yarn size` fails above it and runs in CI.

## What was checked
- **Screens** (`e2e/screens.mjs`): 297 views, each at 320, 360, 390 and 430 px, in light and dark, English
  and Spanish, in the five states of design.md, and also over budget, as a read-only member and with
  another main currency. Nothing cut or wider than the screen, no amount
  broken over two lines, no text under 12 px, no touch area under
  44 px, nothing in the console, no serious or critical accessibility problem.
- **Flows** (`e2e/flows.mjs`): 45 of 45. They cover the scenarios of the specs, 200% text on nine pages, the
  focus inside sheets, the bottom bar and choices with the keyboard alone, and every page under the hosting headers and the content policy without a violation.
- **Unit tests**: 145, among them the contrast of every pair of colours in both themes.
- **A clean copy** with only the tracked files: install from the lockfile, types, lint and tests pass.
- **Fresh review**: eight defects found and corrected. The main ones: exchange rates lost decimals, a payment
  that was overdue did not show on Home, and a transaction saved without an answer did not appear in Activity.
- **Independent test**: five defects found and corrected, each with a check that fails without the correction:
  Back left the app from the edit form, a mail never linked was called broken, a payment overdue from an
  earlier statement was dated in the future, main amounts broke over two lines at 320 px, and the bottom bar
  ignored the keyboard. Looking for the same cause elsewhere showed that choices ignored Space; also corrected.

Not checked: a real phone, a real screen reader, and Google sign-in on the live site.

## Dependency audit
Production packages: no critical problem. The high ones that remain have no usable fix; see `follow-ups.md`.

## Pictures
In `pictures/`: [light, English](pictures/normal-light-en.png) · [dark, Spanish](pictures/normal-dark-es.png) ·
[extreme values at 320 px](pictures/extreme-320-dark-en.png) · [empty](pictures/empty-light-es.png) ·
[loading](pictures/loading-dark-es.png) · [error](pictures/error-light-en.png) · [desktop](pictures/desktop.png)
