# Design — add-credit-cards

- **One decision per screen.** The amount and date come first; terms and history follow.
- **Three payment choices**: full (selected by default), minimum, other. Changing it updates
  one sentence: interest and fees, debt reduced, and what the next statement will charge.
- **Ask only what is printed on the statement.** Everything else sits under "More details".
- **Never ask for the full number.** The form says so where the digits are entered.
- **Plain words**: "avoids interest", not "grace period". Estimates are labelled as such.
- **Colour has one meaning**: red only when over the limit or past due. No pop-ups or badges.
- **The server calculates.** The client only formats, so the two can never disagree.
- The selected card is in the URL, so refresh, back and shared links keep it.
