# parallax-environments
Deep, layered landscapes scrolling at different speeds: 4–6 planes from sky to foreground, each lighter and simpler with distance. The world is the star; characters travel through it.
Reference: `parallax-environments.png`, `parallax-environments_sheet.png`. Palette: `palettes.json` → `omni-vista32`.

## Resolution and scale
- Buffer 180×320, scale 6. Each layer is its own strip, wider (or taller) than the buffer so it can scroll and wrap: width a multiple of the buffer width (360, 540) or a seamless tile.
- Vertical reels scroll vertically too: crane shots move layers in y at layer speeds.

## Layers (back to front)
| layer | speed | colors | detail |
|---|---|---|---|
| sky | 0 – 0.05 | 3–5 (dithered bands) | gradient, sun or moon, stars |
| far | 0.1 – 0.2 | 2–3, light, low saturation | mountain or skyline silhouette |
| mid-far | 0.3 – 0.4 | 3–4 | hills, forests, buildings as shapes |
| mid (action) | 1.0 | full ramps | ground, characters, props |
| foreground | 1.3 – 2.0 | 2–3, darkest | grass, branches, posts, framing silhouettes |

- **Atmospheric perspective**: each step back gets lighter, bluer (or toward the sky color) and uses fewer colors. The palette `omni-vista32` has a ramp per depth.
- Foreground layers pass in front of the subject briefly; they sell speed and depth. Keep them dark and simple.

## Palette
- 24–40 colors split by depth: sky ramp (5), far (3), mid-far (4), mid materials (3–4 each), foreground darks (3), accent (2).
- Time of day = swap the sky and far ramps; mid and foreground follow by one step.

## Characters
- 16–32 px in the mid layer. Read by silhouette and walk cycle first; faces only on closer shots.
- Characters can be shown as small figures against a vast world (awe, journey) or close (`px_scale` 9–12) for emotional beats.

## Animation
- Layers scroll at 30 fps in whole pixels: offset = `Math.round(camX × speed)` per layer (`parallax.mjs`). This removes shimmer.
- Walk cycles 6–8 frames at 10–12 fps; feet locked to the ground speed (ground scroll speed = stride distance per cycle).
- Ambient loops per layer: clouds drift (sky own speed), trees sway (2-frame), water shimmer (palette swap), birds (2-frame flap).

## Environment design
- Design each layer as a seamless loop (left edge matches right edge) for long scrolls.
- Vary the silhouette rhythm: big-small-small-big, never evenly spaced trees or buildings.
- One landmark per location (a tower, a giant tree, a mountain peak) that stays in the far layer for orientation.

## Lighting
- Light comes from the sky layer: its colors tint the far layers; mid layer gets a key and rim from the sky's direction.
- Sunset or sunrise: rim light on the mid layer's top edges (`rim()`).

## Composition and camera
- Vertical 9:16: sky takes the top third or more, the horizon low for awe, high for intimacy and ground detail.
- Camera moves: lateral tracking (journey), vertical crane (reveal from ground to sky or sky to ground), a slow push = cut to a closer `px_scale` + slow pan.
- Time passing: hold the camera, cycle the sky ramp (day → dusk → night) over the shot.

## FX
- Weather and particles on their own layer with their own speed (snow near the camera moves faster).
- No bloom, grain or blur.

## Common failures
- All layers with the same contrast (flat). Foreground too detailed (steals focus).
- Fractional scroll offsets (shimmer). Visible seams where the loop wraps.
- Character feet sliding on the ground (stride vs scroll mismatch).

## Engine recipe
`lib: ["pixel-kit/pixel", "pixel-kit/palette", "pixel-kit/parallax"]`; define layers as `{ key, speed, w, h, draw(p, w, h) }`, cache each strip once, call `parallax(p, layers, camX, camY)` inside the frame's `pixelLayer`.

## Agent notes
- art-director: one strip per layer per location, seamless; landmark per location.
- storyboard: write camera speed per shot in low-res px per frame; long scrolls through `continuous_camera` seams.
- cinematographer: camera moves are lateral or vertical; zoom only by `px_scale` cuts.
- qa: no seams on wrap, no shimmer, feet locked.
