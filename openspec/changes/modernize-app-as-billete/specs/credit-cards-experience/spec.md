# Credit Cards Experience — Delta

## ADDED Requirements

### Requirement: Any colour for a card
The user MUST be able to give a card one of at least 24 colours or any other, on phone and web, seeing the card change before saving. The choice MUST work with touch, mouse, keyboard and screen reader. The text on the card MUST have a contrast of at least 4.5:1 with any colour.

#### Scenario: Ready colour
- **When** the user opens the colour of a card and picks a violet one
- **Then** the drawn card changes at once, and after saving it has that colour on every device

#### Scenario: Own colour
- **When** the user moves the sliders of hue and tone, or types a colour code
- **Then** the card shows that exact colour, and its text turns black or white, whichever reads better

#### Scenario: Keyboard
- **Given** the web app and no mouse
- **When** the user reaches a slider and presses the arrow keys
- **Then** the colour changes step by step, and its value is announced

#### Scenario: Card from before
- **Given** a card saved with one of the former six colours
- **When** the new version opens
- **Then** it keeps its colour

### Requirement: A card is recognised by its colour
Wherever a list names a card, a small drawing in its colour MUST be beside the name. The colour MUST NOT be the only way to tell it apart.

#### Scenario: To pay soon
- **Given** two cards to pay
- **When** Home lists them
- **Then** each has its name and its own colour

### Requirement: Interest of a card, calculated and projected
Cards and the page of each card MUST show its calculated interest and its projected interest apart, with the date each amount is charged and by when to pay to avoid it.

#### Scenario: Closed statement not due yet
- **Given** a card that closed on December 20 with 420 of interest and 18,000 of principal at 60%, due on January 12
- **When** its page opens on December 30
- **Then** it shows 420.00 calculated, and 900.00 projected for January 20 if it is not paid by January 12

#### Scenario: Overdue
- **Given** a card whose due date passed without payment
- **Then** it says since when, and which part of the interest is charged even if it is paid today
