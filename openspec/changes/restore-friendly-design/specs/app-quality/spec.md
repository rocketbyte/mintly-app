# App Quality — Delta

## MODIFIED Requirements

### Requirement: Quick to open
Opening Home on a phone with a saved session MUST show the figures of the month after one data request once the profile and wallets are loaded, and MUST NOT wait for any other. The blocks in view that have data of their own (the email link, the daily average, late card payments and Kualtico's note) MAY need one request each, so at most five in all; a block far below the screen MAY load when it comes near; and returning to Home within a minute MUST need none. The entry script MUST NOT exceed the size saved in the repository.

#### Scenario: Request count
- **Given** the exported app, a fake API and a saved session
- **When** Home opens
- **Then** the fake API receives at most five data requests after the profile and wallets, none of them twice

#### Scenario: Only the figures answer
- **Given** a server that answers the summary and fails every other data request
- **When** Home opens
- **Then** the spending, the balance, the donut and the coming payments are shown
