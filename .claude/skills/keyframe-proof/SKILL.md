---
name: keyframe-proof
description: The second user checkpoint — build only the key frames, show one sheet, get the direction approved before in-betweening. Use at S4a on every reel; it is the largest measured token saver.
---
# Keyframe proof (keys before in-betweens)

Why: on moment-vs-eternity 46% of all tokens (457k) went to revisions after delivery, mostly new direction ("make eternity an infinity symbol", "more contrast", "nicer cross") that six still frames would have surfaced for ~30k.

1. Storyboard writes `timeline.keyframes: [{f, note}]` — 6–8 frames: hook f0, each reveal/hit +2 f, the emotional peak, the end card. (Without it, `sheet.mjs --keyframes` auto-picks f0, sync events, top-intensity events and the last frame.)
2. S4a brief to the engineer(s): "make these frames final-quality stills (composition, scale, colour, type); rough motion only; stop." Budget ≈ 30% of S4.
3. `node tools/lint-camera.mjs <slug>` then `node tools/sheet.mjs <slug> --keyframes` → qa/sheets/keyframes.png. Director views it once and fixes obvious framing problems first (empty thirds, tiny subjects, caption collisions).
4. SendUserFile the sheet with one question: "Is this the look and the idea? Anything to change before I animate it?" Apply the answer to keys only, re-sheet once if the change was large.
5. Only then S4b (in-betweens, secondary motion, particles) and sound.

Do not skip it to save time: a skipped proof is the most expensive decision in the pipeline. If the user says "just go", build the proof anyway and send it without waiting.
