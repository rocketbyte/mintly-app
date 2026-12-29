# Budget Management — Delta

## ADDED Requirements

### Requirement: Limits are adjusted in place
Plan MUST let the owner change the budget and the limit of each category on the same screen, with a slider or by typing an exact amount. The limits together MUST NOT pass the budget. Nothing MUST be sent until the owner saves, and one save MUST send all the changes.

#### Scenario: Slider
- **Given** a budget of 120,000 with 100,000 in limits, 18,000 of them for Food
- **When** the owner moves Food to the end of its slider
- **Then** its limit is 38,000, and the screen says that nothing is left to share out

#### Scenario: Exact amount
- **When** the owner types 14,250.50 as a limit and saves
- **Then** the limit is 14,250.50

#### Scenario: First budget
- **Given** a wallet without a budget
- **When** the owner types 50,000 and saves
- **Then** the budget reads 50,000 and the limits stay on the screen, without an empty field in between

#### Scenario: Lower budget
- **Given** limits that add up to 100,000
- **When** the owner sets the budget to 80,000
- **Then** the screen says that the limits pass it by 20,000, and does not save or change them by itself

#### Scenario: Failed save
- **Given** changes that were not saved because the connection failed
- **Then** they stay on the screen, with a message and a way to try again

#### Scenario: Leaving with changes
- **When** the owner leaves Plan with changes not saved
- **Then** the app asks whether to save or discard them

#### Scenario: Leaving with the browser's Back
- **Given** changes not saved, and another page of the app behind Plan in the browser's history
- **When** the owner presses Back
- **Then** the app asks whether to save or discard them
- **And** closing that question keeps them in Plan

#### Scenario: Signing out with changes
- **When** the owner signs out from the sidebar, the menu or Settings with changes not saved
- **Then** the app says that they are not saved, and signs out only if the owner discards them

### Requirement: Limits show how they are going
Each category with a limit MUST show what was spent, its limit, and both on the slider. A locked budget and a read-only member MUST see the same information without controls to change it.

#### Scenario: Locked
- **Given** a locked budget
- **When** the owner touches a slider
- **Then** nothing changes, and the screen says that the budget is locked

#### Scenario: Hidden budget
- **Given** a member of a wallet that hides its budget
- **Then** they see percentages, and no limit can be read or worked out from the slider
