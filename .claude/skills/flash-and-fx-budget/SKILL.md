---
name: flash-and-fx-budget
description: Rules that stop stacked flashes and heavy FX from washing out frames or slowing renders. Include in every engineer and vfx brief.
---
# Flash and FX budget
Samson failure: engine transition flash + lookdev impact spike + scene-drawn flash all fired on the same frame, so the hit frames went pure white for 3+ frames.

## Ownership
- Full-frame flashes on transition hits belong to the ENGINE only (match_zoom 0.6/2f, bloom_flash 0.65/3f).
- lookdev `event_fx` bloom_spike alpha ≤0.3, scaled by intensity. Pops, ticks and whooshes ≤0.1.
- Scenes may draw LOCAL glints and sparkles. Any scene full-frame wash is capped at 0.25 alpha for ≤3 frames and never lands on a transition hit frame.
- Nothing bright in the 15 frames before the climax hit. The hit itself must be readable.

## Shake
Per kind, scaled by intensity. Noticeable only on intensity ≥0.9. Keep px ≤6.

## Cost
- ≤3 full-frame passes per shot including `global` (vignette + grain count as 2).
- Never chromatic_edge at 1080p (per-pixel JS). Use heat_haze or depth_blur only with a story reason.
- Custom fx/*.mjs must stay stateless.

## Check
Run `node tools/sheet.mjs <slug> --frames <hit-1>,<hit>,<hit+1>,<hit+3> --out flash_check` on the 3 biggest hits.
