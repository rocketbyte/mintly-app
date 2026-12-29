# App Bootstrap — Delta

## MODIFIED Requirements

### Requirement: Auth timeout fallback
While Firebase has not reported a state, the launch screen MUST stay and, after 5 seconds, say that the connection is slow and that it is still trying. The app MUST NOT treat a slow or missing connection as a signed-out user: with no connection at all, a signed-in user MUST see a page that explains the problem and offers to try again.

#### Scenario: Slow network at launch
- **Given** a signed-in user and a very slow connection
- **When** more than 5 seconds pass without an answer from Firebase
- **Then** the launch screen says the connection is slow, and the app opens signed in when the answer arrives

#### Scenario: Network blocked at launch
- **Given** the device has no network connectivity
- **When** the app launches
- **Then** the sign-in screen appears within 5 seconds if nobody is signed in on the device
- **And** a signed-in user stays signed in and sees a page that explains the problem, with Try again, which opens the app once the connection is back
