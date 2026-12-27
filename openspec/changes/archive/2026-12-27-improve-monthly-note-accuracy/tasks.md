# Tasks — improve-monthly-note-accuracy

## Implementation
- [x] Confirm the MONTHLY NOTE card renders `latest.analysis.note` verbatim for a `ready` analysis (MobileDashboard + web), with no client-computed budget/pace/comparison added alongside it. (No code change needed — already verbatim.)

## Tests
- [ ] (If/when the card gains tests) assert a `ready` note string is rendered as-is and no extra verdict text is appended.

## Cross-repo handoff
- [ ] Merge after the `mywallet` producer change is deployed (new prompt applied via re-seed or `PUT /api/pipeline/steps/analyze_month`).
- [ ] Archive both change folders the same day.
