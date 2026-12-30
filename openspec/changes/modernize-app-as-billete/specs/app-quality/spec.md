# App Quality — Delta

## ADDED Requirements

### Requirement: Loading keeps the shape of the page
While a block loads, its place MUST be reserved with the size and shape of what comes, so that the page does not move when the data arrives. What is already known, such as the title, the menu and the period, MUST be shown from the start. A wait MUST be announced once to screen readers.

#### Scenario: Home on a slow connection
- **Given** a server that takes three seconds
- **When** Home opens
- **Then** the title and the period are shown, each block has a placeholder with its shape, and nothing changes place when the figures arrive

#### Scenario: Quick answer
- **Given** a server that answers in 100 ms
- **When** a page opens
- **Then** no placeholder flashes before its content

#### Scenario: One block fails
- **Given** a server that answers everything but the monthly expenses
- **When** Spending opens
- **Then** that block says so and offers to try again, and the others show their figures

#### Scenario: Very long wait
- **When** a page has been loading for more than 10 seconds
- **Then** it says that it is taking longer than usual

### Requirement: Figures stay while new ones load
When the user changes the period, a filter or a reading, or refreshes, the former figures MUST stay in place, marked as old, until the new ones arrive.

#### Scenario: From December to November
- **When** the user changes the month in Spending
- **Then** December's figures stay dimmed until November's replace them, and a screen reader is told that it is loading

### Requirement: Changing place feels immediate
A place already visited MUST show its content at once, and a new one its content or its placeholder. Preparing other places MUST NOT add data requests when Home opens.

#### Scenario: Back to Cards
- **Given** a user who opened Cards a minute ago
- **When** they tap Cards again
- **Then** its cards are shown at once, and are updated afterwards if they changed

#### Scenario: Opening Home
- **When** Home opens and nothing else is touched
- **Then** no data of the other places is requested

### Requirement: What the server lacks is left out
When the server does not offer a figure or a function yet, the app MUST leave out that part without an error. "This no longer exists" MUST be said only of something that was deleted.

#### Scenario: App published before the server
- **Given** a server without projected interest
- **When** the user opens Spending with interest
- **Then** the calculated interest is shown, and nothing says that it failed or that it no longer exists
