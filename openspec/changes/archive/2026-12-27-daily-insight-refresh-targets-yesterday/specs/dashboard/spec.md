# Dashboard — Delta

## ADDED Requirements

### Requirement: Daily insight card
The dashboard MUST show a daily-insight card backed by the latest daily analysis.
Because a daily analysis is unique per date and the app always shows the most
recent one, the card represents "the latest day's analysis". The card MUST show
the top suggestion's title and the analysis summary, and tapping it MUST navigate
to that analysis's detail screen.

#### Scenario: Tapping the insight opens its analysis
- **Given** the dashboard shows a daily insight for the latest analysis
- **When** the user taps the insight card (its listed suggestion)
- **Then** the app navigates to that analysis's detail screen

#### Scenario: Empty state before the first analysis
- **Given** the caller has no daily analysis yet
- **When** the dashboard renders the insight card
- **Then** it shows an empty/explanatory state and does not navigate on tap

### Requirement: Dashboard insight refresh targets yesterday
The daily-insight refresh control MUST run the daily analysis for **yesterday**
(the date before today), regardless of which day the currently shown report is
for. It MUST reuse the existing date-parameterized run path (the same workflow the
nightly schedule uses) rather than a separate run, and MUST show an in-progress
indicator until the run and its poll settle. Because daily analyses are unique by
date, this run produces or replaces yesterday's report, which then becomes the
latest shown on the dashboard.

This MUST be distinct from the analysis detail page's refresh, which regenerates
the date of the report being viewed.

#### Scenario: Refresh catches the dashboard up to yesterday
- **Given** the latest shown analysis is several days old
- **When** the owner taps the dashboard insight refresh
- **Then** a run is started for yesterday's date, a spinner shows while it runs, and on completion the dashboard shows yesterday's analysis

#### Scenario: Refresh re-runs yesterday when it is already the latest
- **Given** the latest shown analysis is already yesterday's
- **When** the owner taps the dashboard insight refresh
- **Then** yesterday's report is regenerated (replaced in place) and the card updates when the new report is ready

#### Scenario: Dashboard refresh is independent of the detail refresh
- **Given** the user is viewing a 3-day-old analysis on its detail page
- **When** they tap the detail page's refresh
- **Then** only that report's date (3 days ago) is regenerated, and the dashboard refresh still targets yesterday
