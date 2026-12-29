# App Quality — Delta

## ADDED Requirements

### Requirement: Correct money display
Every amount MUST use its own currency and the app's language, with a consistent sign. Rounded or shortened amounts MUST be used only in charts and summaries whose exact value is one tap away.

#### Scenario: Wallet in Dominican pesos
- **Given** a wallet in DOP and the app in Spanish
- **When** an expense of 1250.5 is shown
- **Then** it reads as 1,250.50 Dominican pesos, not dollars

#### Scenario: Typing an amount
- **When** the user types `1,250.50`
- **Then** 1250.50 is saved, not 1

### Requirement: Dates in the wallet's timezone
Periods, day groups and "today" MUST use the wallet's timezone, and their names MUST follow the app's language.

#### Scenario: Late at night
- **Given** a wallet in `America/Santo_Domingo` and a purchase on November 30 at 21:00
- **When** November is shown
- **Then** the purchase is there, under November 30

### Requirement: Quick to open
Opening Home on a phone with a saved session MUST need at most three data requests after the profile and wallets are loaded; a block far below the screen MAY load when it comes near; and returning to Home within a minute MUST need none. The entry script MUST NOT exceed the size saved in the repository.

#### Scenario: Request count
- **Given** the exported app, a fake API and a saved session
- **When** Home opens
- **Then** the fake API receives at most three data requests after the profile and wallets

### Requirement: Smooth lists
Activity MUST draw only the rows near the screen, and a change to one row MUST NOT redraw the others.

#### Scenario: Long history
- **Given** 1,000 loaded transactions
- **When** Activity opens
- **Then** fewer than 60 rows are in the page

### Requirement: Usable with assistive technology
Every control MUST have a name and role and work with the keyboard alone, sheets MUST keep focus inside and return it on closing, and charts MUST have a text equivalent.

#### Scenario: Automated check
- **When** each screen is checked against WCAG 2.2 AA with an automated tool
- **Then** no serious or critical issue is reported

#### Scenario: Changing section with the keyboard
- **Given** the focus on a section of the bottom bar
- **When** the user presses Enter
- **Then** that section opens, and the focus stays on it

#### Scenario: Making a choice with the keyboard
- **Given** the focus on one of a few choices, such as how much to pay on a card
- **When** the user presses Space
- **Then** that choice is selected, and the page does not scroll

### Requirement: Safe by default on the web
The hosted app MUST send headers that force HTTPS, block embedding in other sites, block content-type guessing and limit referrer data. A content policy MUST be reported, without breaking sign-in, before it is enforced.

#### Scenario: Exported app under the policy
- **Given** the exported app served with these headers
- **When** every page is opened with the fake API
- **Then** no page breaks and no violation is reported for the app's own files

### Requirement: Nothing private left behind
Signing out or losing access to a wallet MUST remove its data from memory and browser storage. Tokens, amounts and messages MUST NOT be written to the console in a released build.

#### Scenario: Second user on the same browser
- **Given** a user signs out
- **When** another user signs in on the same browser
- **Then** nothing from the first user appears, even for a moment
