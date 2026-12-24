---
name: engineer-work-split
description: How the Director splits S4 animation across parallel animation-engineer agents without file conflicts or turn-limit failures.
---
# S4 engineer split
## Grouping
- 3–4 engineers, each owning 2–3 scene modules, all launched in ONE message together with vfx-lighting and sound-composer.
- Whoever owns a shared location (temple, house) owns ALL scenes set there and its helper (`scenes/_temple.mjs`).
- The heaviest set piece (collapse, battle) gets its own engineer and maxTurns 40, or two engineers splitting by shot. The samson temple engineer used 190k tokens and hit the 30-turn cap.

## Before the first preview (2026-12-11)
Every engineer checks its own shots at the start, middle and end of each camera move: heads and sign words whole, no headless bodies, nothing behind the captions. These were most of the sev 2 defects on three reels. Prefix temp files per engineer; they share the scratchpad.

## Helper naming
- Shared helpers: `scenes/_<owner>.mjs`. The cache hashes every scenes/ file that isn't a shot module, so edits re-render correctly.
- Engineers never edit assets/. If an asset lacks a feature (sit pose, reaching hand, per-brow), report it so the Director routes it to the art-director in the same wave.

## Brief template (≤250 words)
GOAL (files + shot ids) · INPUTS (timeline, bible, assets, engine API section, the brief's line range for these scenes) · CONTRACT (render(ctx,f,api), shot-local f, api.layer, `if (api.since(id)===0) api.hit(id)` for every event) · FLASH RULE · CAPTION BAND from `bible/style.json` caption (phrase-yellow: centre y 1240, two lines ≈ 1170–1320 of 1920): every face stays above y 1120 for the WHOLE shot, mid-move frames included (just-listen: engineers used the old 1330–1560 band and framed faces under captions) · TEST (`sheet.mjs --frames … --out <unique>`, ≤3 views) · DONE-WHEN · BUDGET.

## Verify reports (0 tokens)
After S4: run `render --preview` + `tier0`. Event-sync proves every api.hit landed, and render stats give ms/frame. Never trust "verified by reading code".
