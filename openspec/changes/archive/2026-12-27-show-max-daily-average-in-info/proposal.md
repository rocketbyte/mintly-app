# show-max-daily-average-in-info

## Why
The Daily-avg explanation tells the user what the figure and its colour mean, but
it stops short of the one number they actually want: "how much can I spend per
day and still stay green?" That target already exists in the backend pace
response as `expectedDailyAverage` (the daily rate that lands exactly at the
variable budget), so we can surface it as a dynamic, personalised line at the end
of the explanation.

## What changes
- `dashboard`: ADDED — the Daily-avg stat's explanation sheet MUST end with a
  dynamic line stating the maximum daily average the user can sustain and still
  stay "green" (on track for budget), using the backend `expectedDailyAverage`
  (= variable budget ÷ days in month). When no budget is set, the line MUST be
  omitted (there is no target to show).

## Impacted capabilities
- `dashboard` (ADDED)

## Out of scope
- Any backend change — the value is the existing `expectedDailyAverage`.
- The Projected and Fixed explanations.
