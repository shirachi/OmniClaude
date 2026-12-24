# Retrospective: snowflake-designer (48.8 s pixel explainer, Nov 2026)
This was a 2D pixel reel with pixel3d plates for DNA, Earth and the solar system. It is a seamless loop on supplied music, with captions and no VO. It shipped at 30 fps and at 60 fps (frame-doubled). Total spend was ≈2.35M tokens against an approved 2.4M; the base cap is 1.2M.

## Token spend
| Phase | What it covered | Tokens |
|---|---|---|
| First build | S0–S7 | ≈1.03M (S4a key frames 230k, S4b 230k) |
| rev2 | Dynamic camera and ornate art | 560k |
| rev3 | Flakes, comb, sunflower, shell, steady end | 220k |
| rev4 | Sparkles, bee, DNA, quality pass | 370k |
| rev5 | Callouts and Bible names | 170k |

More than half the spend came after delivery. Every one of those rounds was a **look** request ("more ornate", "more sparkle", "more notes") that a richer keyframe proof could have caught.

## What the user rejected, and the rule that came out of it
1. **"Straight up and down, too simple" (v1).** The camera was dead because style.json had parallax 0. Now pixelLayer re-pixelates the camera, parallax is 1, and the dynamic camera comes from `pixel-kit/cam.mjs`. Check it on 2-frame strips.
2. **"Skimpy, flat" art.** Thin 1-px line flakes. → Use 2–3-px solid strokes with a slab for depth, shading, outline and glint, matched to the user's refs.
3. **"More sparkle and shine" (asked twice).** → The sparkle layer (crosses, glint bands, rim pixels) is now default on every hero object.
4. **Background clones.** Every falling flake was the same. → Use ≥6 shapes, tints, and varied spin and speed. Pin story subjects to explicit variants.
5. **Context-free numbers ("why 34 + 55?").** → Callouts with leaders to the exact element and a one-line "why".
6. **Too dynamic at the end.** → Reflective sections use a steady camera that keeps the beat pulses.
7. **Empty space under the Bible web.** → Fill it with content (66 full book names, middle-out), not with glow.
8. **Bee too small and plain.** → A hero creature is ≥40 px, redrawn from the user's photo, with a 3-pose wing flap.

## Defects found in verification (cheap to catch, expensive to miss)
- A follow-cam was still offset when the scene_morph window opened, so the comb doubled. Ease back to the seam framing first.
- `bloom_flash` gave a muddy grey and `match_zoom` a pale wash on dark scenes. Use `scene_morph`.
- A Bayer-dithered glow disc read as a checkered square. Use a low-alpha `glowBlob`.
- Callouts lingered into the next morph, and text in rolling layers looked jagged. Fade callouts out early and draw them screen-space.
- The 3D cache ignored `scenes3d` edits (use `--force`), and soft 3D sparkle sprites vanished (use a NearestFilter star texture).
- `asset-promote.mjs` kept reel-depth imports. Fix to `../../../engine/` and `../pixel-kit/pixel.mjs`.

## Next pixel reel
- At the KEYFRAME PROOF, show final-density frames: sparkle layer, callouts, background variety, hero at full size, and a 2-frame camera strip. Ask "ornate enough?" explicitly.
- Name the steady and dynamic camera sections at the script checkpoint.
- Start from `library/assets/pixel-nature/` and `pixel-kit/cam.mjs`; don't redraw them.
