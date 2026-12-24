---
name: revision-batching
description: Run the single allowed revision loop cheaply — fresh tightly-scoped agents in one parallel message, engine fixes by the Director, verified by one recheck sheet.
---
# Revision batching (S7)
Samson numbers: 5 fresh revision agents cost 105k total (15–25k each). Resuming the original temple engineer would have re-read a 190k context.

## Rules
- One loop. Sev 1–2 plus one cheap batch of sev 3. Sev 4 only if it's a one-line fix.
- FRESH agent per owner with a ≤150-word brief: the defect IDs, frames and fix, the files it may touch, and a verify command with a unique `--out` name. maxTurns 10–12.
- Resume an existing agent only if its context is under ~60k and the fix needs its memory.
- Launch every owner in ONE message. Asset fixes (art-director) run in the same wave because scene agents don't depend on asset internals, only the API.
- Engine-level defects (transition card border, seam, cache) are the Director's to fix in engine/. Test with a sheet.
- Every brief repeats the FLASH RULE (skill `flash-and-fx-budget`).

## After
1. `render --preview` (only the changed segments re-render) + `tier0`.
2. One Director recheck sheet of all defect frames (skill `qa-picture-pass`).
3. Log the spend: `node tools/budget.mjs <slug> S7 <tokens>`.
