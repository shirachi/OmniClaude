---
name: camera-language
description: Camera rig presets (engine/lib/camera.mjs), shot-size and framing rules, and how camera moves lock to music — for the cinematographer, storyboard and engineers. Use whenever shots get camera moves or a framing/camera defect is fixed.
---
# Camera language (data, not code)

Shots carry `"camera": {"moves":[...], "keys":[...optional], "motion_blur": bool}`. Moves use LOCAL shot frames (`f0`,`f1`, default whole shot), hold their end state, and stack: one primary + ≤2 accents. Visual reference for every preset: `reels/_camera_demo/qa/sheets/camera_presets.png`.

| preset | params (defaults) | use for |
|---|---|---|
| push_in | amount .12, to [dx,dy], ease inOutSine | realisation, tension, "look closer" |
| pull_out | amount .15, from [dx,dy] | reveal, isolation, ending wide |
| dolly_zoom | amount .25 (pair with push_in .05) | THE world-shift moment, once per reel |
| crane | dy −300, amount .04 | scale, hope, rising to a reveal |
| truck | dx 200 | travel, timelines, montage |
| arc | deg 4, dx 160 | orbit feel around a hero object |
| whip | dx/dy, short window + motion_blur | jump to a new subject inside a shot |
| snap_zoom | amount .06, events [ids] or at [f], decay 8 | beat punches on real hits only |
| handheld | profile calm/tense/run | urgency, POV, unease (amp ≤ .015) |
| shake | events [ids], px 14, frames 10 | impacts (lookdev shake also exists: use one, not both) |
| rack_focus | from fg, to bg, max 8 | shifting attention between layers |
| focus | layer mid, max 5 | shallow depth of field, isolation |
| drift | dx 24, dy −16, zoom .025 | anything that would otherwise be static |

Rules learned in production
- The stillest shot comes right before the biggest hit; the biggest camera change lands ON the hit frame.
- Framing failures were 3 of the last 4 QA defects on moment-vs-eternity (tiny icons, empty top half, crop on a push): hero subject ≥20% frame height in CU/MS, nothing key <6% of frame area, check pushes don't crop the hero at their end frame.
- Scenes drawn with a global-F camera (continuous worlds) still get moves on top — keep moves gentle (amount ≤ .1) so the joins stay invisible.
- Zoom below 0.7 shows the world's edge unless the scene draws past the frame; above 2.5 pixel art turns to mush.
- Fast travel (>35 px/frame) needs `motion_blur: true` (engine averages 3 sub-frames only on fast frames, ~+10% render time).
- Never stack: engine transition flash + snap_zoom + shake on one frame reads as a glitch. Pick one accent per hit.
- Seams are camera work. Read each boundary's `"vector"` from the storyboard and write A's exit and B's entry moves from the recipe table in `.claude/skills/transition-selection/seams.md` §2 (cut-the-curve, zoom-through, inverse zoom). Entry ≥ exit length, the same zoom sign on both sides, `motion_blur: true` on both shots.
- Gate: `node tools/lint-camera.mjs <slug>` exits 0 (speed, zoom, rotation, monotony, linear eases, static shots, beat-locked punches).

## Smooth key paths (2026-11-25, lesson from modern-day-king)
Per-key `ease` makes the camera stop at every interior key. For any shot with 3+ keys set `"camera": {"smooth": true, "keys": [...]}`: one C1 Hermite path through all keys (zoom in log space), with no stops. `"smooth_ends": "moving"` keeps the velocity at the first and last key for cut-the-curve seams (default "rest"). Moves still stack on top; avoid chaining inOut presets back to back (each one stops at its window edges). Use one long move, or keys with smooth.

## Shot recipe cards (video-shotcraft, Apache-2.0)
`vendor/github/Vincentwei1021-video-shotcraft/references/shots/{camera,transition,rhythm,opening,outro,typography}/*.md`: 124 named moves with timing. Read the card, express it as `camera.moves`/keys here; never run its Remotion code. Rules: skill `reference-repos`.
