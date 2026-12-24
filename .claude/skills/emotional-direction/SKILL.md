---
name: emotional-direction
description: The Director's emotional-storytelling checklist at G1 (script), G3/G3b (storyboard and camera) and the S4 briefs — through-line, beat emotion blocks, one peak, performance tracks, emotion-led camera, light and silence. Use on every reel before approving the script and the storyboard.
---
# Emotional direction (main session)
The Executive Director plays the emotional storytelling director. No extra agent: specialists get the emotional intent through their briefs and the DNA files (`library/dna/emotion.md`, `acting.md`, `audio.md` section emotion), and the Director checks it at the gates. Every check below is either a zero-token tool or a few lines of JSON.

## G1, script (before the user checkpoint)
1. `node tools/lint-emotion.mjs <slug>`: no FAIL; each WARN fixed or justified in one line.
2. Read only `through_line` and the INFO arc line. Ask:
   - Is the controlling idea one sentence, and does the payoff break the stated `belief`?
   - Does the hook show a want before the danger (empathy first)?
   - Is there one peak at 65–90%, with a rest before it?
   - Does each `behavior` describe something drawable (eyes, hands, breath, a task stopped), not a label?
3. Put the through-line and the arc in the user checkpoint message (one line each), so the user approves the feeling, not just the hook.

## S2 brief, art-director
Ask for a `performance` profile per recurring character (acting.md §profile) and its `map` onto life.mjs channels. Minimal-face styles map emotion to pose, breath, head and light.

## G3, storyboard (and G3b camera)
1. `node tools/lint-emotion.mjs <slug>` again (now with the timeline): performance tracks valid, a reaction within 24 f of every strong hit, the biggest camera change on the peak, the shot before the peak the stillest.
2. Check the storyboard put each beat's `feel` into: the shot's `performance` track (life STATES), `camera_intent` (emotion.md §4 table) and the keyframe notes (the reads include the emotional read: "we see him stop breathing").
3. Cinematographer brief: "camera follows the emotional change, not the plot; use the emotion.md §4 row for each beat's feel".

## S4 briefs
- animation-engineer: "drive characters with `performAt` from the shot's performance track; eye life, breath and hesitation per acting.md; hero shots at acting scale 4+".
- vfx-lighting: "one light story across the reel following the intensity curve (emotion.md §4); light sources stay put".
- sound-composer: "plan silence first (audio.md emotion); one ambience bed per place or mood; breath, heartbeat and foley only where a visible action carries them; loudest section on the peak".

## Keyframe proof (user checkpoint 2)
Include the peak and the frame right before it (the stillness) among the 6–8 keyframes. If the peak doesn't read as a still, fix the pose and staging before in-betweening.

## After sound (before QA)
`node tools/lint-emotion.mjs <slug>` a third time (now with score.json): silence planned, loudest music on the peak, an ambience bed present. Then QA runs `emotional-review` inside its normal pass.

**Bearded characters never show a mouth (user rule 2026-12-15).** Write their feeling into eyes, lids, brows, look direction, head, hands, body and floating marks. No smile, frown, open or talking mouth in the beat block; full rule in skill `style-voxel-chibi`.
