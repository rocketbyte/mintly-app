# Dashboard — Delta

## ADDED Requirements

### Requirement: Monthly note is rendered verbatim
The MONTHLY NOTE card MUST display the server-provided `analysis.note` text exactly as returned for a `ready` analysis, including a graceful "not enough data to produce an accurate report" message. The client MUST NOT compute, derive, or append its own budget verdict, pace, percentage, or any comparison to the note — all financial judgment originates in the backend so the wrong-verdict hallucination cannot be re-introduced on the client.

#### Scenario: Graceful insufficient-data note renders as-is
- **Given** the backend returns a `ready` monthly analysis whose `note` says an accurate report can't be produced yet
- **When** the card renders
- **Then** that message is shown verbatim, with no fabricated numbers or client-added verdict

#### Scenario: Client adds no verdict of its own
- **Given** any `ready` monthly note
- **When** the card renders
- **Then** the only financial statement shown is the backend `note` text — the client does not inject a budget/pace/percentage judgment alongside it
