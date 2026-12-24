# hd-painterly
High-resolution pixel painting: big canvases, soft clusters, many ramps and rich light. Close to a painting from far away, clearly pixels up close. Best for key art moments and emotional peaks.
Reference: `hd-painterly.png`, `hd-painterly_sheet.png`. Palette: `palettes.json` → `omni-oil64`.

## Resolution and scale
- Buffer 360×640, scale 3 (default). Extreme detail moments 540×960 ×2. Never above 540 wide: past that it stops reading as pixel art.
- Cost is high: each frame has 4× the pixels of a 180×320 buffer. Prefer slow camera moves, parallax and light animation over many redrawn character frames.

## Palette
- 48–96 colors in long ramps (6–9 steps) per material: sky, skin, foliage, stone, cloth, metal, accent.
- Strong hue shifting along every ramp (shadows to violet or teal, lights to gold or pink). Saturation peaks in the mid-tones, drops in deep shadows and highlights.
- Colors still come from the palette only (`quantize()` after painting gradients).

## Technique
- **Clusters, not lines**: forms are built from soft clusters of 2–4 neighboring ramp steps. Avoid single orphan pixels except for sparkle highlights.
- Manual anti-aliasing on silhouettes against the sky (1 intermediate step); interior edges blend through the ramp.
- Texture: light ordered dithering (25–50%) only for large gradients (sky, fog); everything else is clustered shading.
- Big shapes first (value study in 4 tones), then color ramps, then detail only where the eye goes.

## Characters
- 64–96 px tall, realistic to semi-realistic proportions (head 1/6–1/7) or stylised heroic (1/5).
- Faces: eyes 3–4 px wide with lids, brows and a highlight; mouth 6–10 px; nose by a shadow cluster. life.mjs channels map to cluster shifts (`brow → brow cluster 1–2 px`, `lids → upper lid cluster`, `mouth → corner pixels`).
- Hair and cloth in clustered strands with highlight bands.
- Limit animated parts: breathing (torso cluster 1-px rise), blinks, hair and cloth sway, head turns. Full-body actions are few and planned on keyframes.

## Animation
- Characters 8–12 fps with long holds; mostly "living paintings": light shifts, particles, cloth, hair, eyes.
- Camera and parallax at 30 fps in whole pixels.
- Big actions: 4–6 key poses with 1–2 smears; cut away to reactions rather than animating every frame.

## Environment
- Painted backdrops with depth: foreground (darkest, partly out of frame), subject plane, deep background with atmospheric haze ramps.
- Light sources painted into the scene (sun shafts as dithered bands, glowing windows, embers).

## Lighting
- Complex but planned: key, fill and rim colors from the palette; light shafts with dithered falloff; bounce light on the shadow side (a warm or cool step).
- The light story follows emotion.md §4; the brightest frame of the reel is the peak.

## Composition and camera
- Painterly framing: strong focal point, leading lines toward it, value contrast highest at the focus.
- Vertical: tall subjects (a figure on a cliff, a tower, light falling from above).
- Camera: slow pushes (`px_scale` cut + slow pan), cranes over painted layers, held frames on the peak.

## FX
- Particles and light drawn in the palette (sparkles, embers, light shafts). No bloom, grain or blur.

## Common failures
- Noise: too many single pixels (banding of random colors). Keep clusters.
- Smooth gradients pasted in (not palette-locked). Run `quantize()`.
- Animating everything: the render cost explodes and the motion looks jittery. Animate light and small parts.

## Engine recipe
`lib: ["pixel-kit/pixel", "pixel-kit/palette", "pixel-kit/pixel-light", "pixel-kit/parallax"]`; paint static plates once into cached buffers (`sprites.cached`), animate only overlays per frame; `quantize()` each plate at build time, not per frame.

## Agent notes
- art-director: value study first (4 tones), then ramps; reserve this style for reels or beats where the extra cost buys emotion.
- storyboard: fewer, longer shots; mark which elements move.
- animation-engineer: cache plates; per-frame work only for moving parts; check ms/frame with a 1-shot render first.
- qa: cluster cleanliness, palette lock, peak frame brightest.

Note: `pixel-kit/figure` gives the hero's proportions and poses but shades flat. For hd-painterly heroes, hand-cluster the shading over it (2–3 extra ramp steps on face, cloth folds) or draw the hero as its own `assets/own/` sheet.
