---
description: Produce a reel in the true-3D lowpoly3d style (rigged characters, low-poly worlds, game-engine cameras) through the OmniClaude pipeline
argument-hint: <topic or idea>
---
Topic: $ARGUMENTS

Run the normal production pipeline (`/reel` rules: docs/contracts.md, CLAUDE.md, the two user checkpoints) with the style locked to **lowpoly3d**:

1. Intake: create reels/<slug>/ and write brief.md and state.json as /reel does. In brief.md set `style_family: style-lowpoly3d` and skip style-picker. Any format or structure the topic needs is fine. Don't copy the reference's "pick one world" format, script or worlds (rule 13).
2. Every specialist brief names skill `style-lowpoly3d` (and its `api.md` for engineers and vfx) and pastes that role's snippet from skill `art-style-replication`. The look is the measured **pixel3d** style (`library/styles/pixel3d/ART_STYLE_BIBLE.md`): pixel plates on by default (`bible/style3d.json` `pixel` 4, or 3 for faces and interiors), `pixel3d` bitmap captions. Record the FLEXIBLE choices (HUD, caption band, karaoke, hook title, end card, world type) in brief.md. Reference evidence for technique only: `references/pixel3d/rN/timeline.md` and `motion_*.png`, plus `references/absolute10/style_lock.md`.
3. S1 screenwriter (follows brief.md `script_skill`, default `shorts-viral-scripts`): short declarative VO lines for one calm narrator (Charon), with one planned musical peak.
4. S2 art-director: `bible/style3d.json` (world look presets and overrides, hero spec with signature colour and accessory, crowd palette, kit props per world) plus `bible/style.json` with the caption block from the skill. There's no 2D asset drawing.
5. S3 storyboard and cinematographer: shots get a `camera3d` intent block (rig from the skill's camera table, key positions in metres). Add timeline.keyframes for the proof.
6. S4a: engineers write `scenes3d/<shot>.js` only. Then run `node engine3d/render3d.mjs <slug> --keyframes` and `node tools/sheet.mjs <slug> --keyframes`, and run KEYFRAME PROOF checkpoint (b) with the user.
7. S4b, then `node tools/finish.mjs <slug>` (renders the 3D plates automatically), then `node tools/style-compare.mjs <slug> --sheet`. QA scores with the art-style-replication rubric next to the normal rubric. One revision batch, then `node tools/finish.mjs <slug> --final`.
