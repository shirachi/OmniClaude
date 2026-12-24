# atmospheric-dark
Few colors, deep shadow, small pools of light. Figures are mostly silhouettes; the darkness and the light do the storytelling.
Reference: `atmospheric-dark.png`, `atmospheric-dark_sheet.png`. Palette: `palettes.json` → `omni-nocturne12`.

## Resolution and scale
- Buffer 180×320, scale 6 (default); intimate close-ups `px_scale` 9 or 12. Lower resolution hides detail, and hidden detail is the point.

## Palette
- 8–16 colors: 4–6 cold darks (blue-black to slate), 2–3 mid greys, ONE warm light ramp (3 steps: ember, flame, core), optional one cold light (moon).
- About 80% of every frame is the darkest 3 colors. Light is rare, so it is precious.
- The warm light ramp is the motif color: it appears where hope or life is.

## Characters
- 12–24 px tall, mostly silhouette (darkest color) with a 1-px rim on the side facing the light. Face details only when lit, and then just 1-px eyes catching the light.
- Emotion through posture and breath (life.mjs `pose.cog`, `pose.shoulders`, `breath` → 1-px shoulder rise), and through what the light does to them.
- Keep the silhouette unique: a hood, a lantern, a staff, a coat shape. Silhouette is identity here.

## Animation
- Slow: 6–8 fps for characters, holds of 1–2 s. Breathing idle (2 frames, 1-px rise) is mandatory in still shots.
- Light flicker: 2–3 palette steps in a seeded pattern (`pixel-light.mjs flicker(f, seed)`), never a regular blink.
- Ambient motion carries life: dust motes, rain lines, fog drifting at 1 px per 4–8 frames.

## Environment
- Shapes, not textures: big dark masses (trees, walls, cliffs) with edges defined by 1-px rim or by the background being slightly lighter.
- Fog layers: 2–3 dithered bands of the mid grey at low density, each scrolling at its own speed.
- Rain or snow on its own layer; drops are 1×2 or 1×3 px lines, a few brighter ones near the light.

## Lighting
- Pools of light via dithered radial falloff (`lightPool()`): core → flame → ember → darkness in Bayer-dithered rings. Light falls off in 3–4 rings, never a smooth gradient.
- Light reveals: what the story needs the viewer to see is the only thing lit.
- Light story across the reel (emotion.md §4): the pool shrinks for dread, grows for hope. Sources stay put between shots.

## Composition and camera
- Large negative space (dark), subject small and near the light. The stillest, darkest frame goes before the hit (emotion.md).
- Vertical frame: light source high (a window, the moon) or low (a lantern), the figure between darkness above and below.
- Camera: very slow whole-pixel drifts (1 px per 3–6 frames) or locked off. Cuts over moves.

## FX
- Lightning or a flare = 1–2 frame full-palette flash, then darker than before.
- Embers and sparks as single bright pixels with short trails. No bloom, grain or blur; vignette ≤0.2 allowed.

## Common failures
- Grey mush: too many mid tones. Keep the darks dark and the light bright.
- Lighting everything a little. Light one thing.
- Too fast: this style dies with busy motion.

## Engine recipe
`lib: ["pixel-kit/pixel", "pixel-kit/palette", "pixel-kit/pixel-light", "pixel-kit/parallax"]`; draw darks, then `lightPool()` on top inside the same buffer; `rim()` on silhouettes; fog layers through `parallax()`.

## Agent notes
- art-director: silhouette sheet first (identity), then the rim and lit-face version.
- storyboard: write each beat's light state (pool radius) next to its `feel`; the sound plan should lean on silence and ambience (audio.md emotion).
- animation-engineer: breath idles in every hold; seeded flicker, never sine.
- qa: check that the lit area matches the beat's intent; no flat grey frames.
