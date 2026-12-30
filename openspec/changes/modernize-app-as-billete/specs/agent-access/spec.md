# Agent Access — Delta

## ADDED Requirements

### Requirement: Connect an agent from Settings
Settings MUST let the user create, see and remove the keys that let an AI agent read their wallet, and show the address and the steps to connect. Before creating one, it MUST say that the agent can read the wallet and cannot change it.

#### Scenario: First key
- **When** the user creates a key called "Claude Code" for 90 days
- **Then** the key is shown once, with a button to copy it and the steps to connect

#### Scenario: Seen only once
- **Given** a key that was just created
- **When** the user closes it and comes back
- **Then** the list shows its name, last characters, last use and expiry, and the key cannot be seen again

#### Scenario: Remove
- **When** the user removes a key and confirms it
- **Then** it leaves the list, and the screen says that the agent can no longer read the wallet

### Requirement: Keys do not stay on the device
A key MUST NOT be stored on the device, appear in an address, or be written in logs.

#### Scenario: Shared computer
- **Given** a user who created a key in a browser and signed out
- **When** someone else uses that browser
- **Then** nothing of the key can be found in it
