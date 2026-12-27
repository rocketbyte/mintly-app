# improve-monthly-note-accuracy

## Why
The dashboard MONTHLY NOTE card recently showed a wrong verdict — *"expenses … exceeding the total budget of $170,000"* when expenses were only $83k. The root cause and the fix live in the backend (`mywallet`), which now computes a deterministic budget verdict and rewrites the `analyze_month` prompt to forbid invented comparisons and to emit a graceful "can't produce an accurate report" message when data is insufficient.

This consumer change records the frontend contract: the card MUST render the backend note **verbatim** and MUST NOT derive or append any budget verdict of its own (which would risk re-introducing a client-side hallucination). The card already renders `analysis.note` as-is, so this is a contract/coordination change with no behavioral code change expected.

## What changes
- `dashboard`: MODIFIED — the MONTHLY NOTE card MUST display the server `analysis.note` verbatim, including the graceful "not enough data to produce an accurate report" message, and MUST NOT compute or show its own budget verdict, pace, or comparison.

## Impacted capabilities
- `dashboard` (MODIFIED)

## Cross-repo
Paired with the `mywallet` producer change `improve-monthly-note-accuracy` (deterministic budget verdict + rewritten `analyze_month` prompt). The backend ships first. See `openspec.link.json`.

## Out of scope
- The note's wording/accuracy itself — owned by the backend producer change.
- The existing loading / failed / empty states of the card (unchanged).
