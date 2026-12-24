# cinematic-16bit
Console-era storytelling: layered scenery, rich hue-shifted ramps, readable mid-size sprites, dramatic skies. It feels like a cutscene from a story game, but every design is original.
Reference: `cinematic-16bit.png`, `cinematic-16bit_sheet.png`. Palette: `palettes.json` → `omni-dusk32`.

## Resolution and scale
- Buffer 270×480, scale 4 (default). Close-ups: per-shot `px_scale` 6 (buffer 180×320) or 8 (135×240). Wides stay at 4.
- Whole-pixel grid always; one buffer per layer group (bg, mid, fg) so parallax can move them separately.

## Palette
- 32–48 colors, organised as ramps of 4–6 steps (sky, foliage, stone, skin, cloth, accent, darks).
- **Hue-shift every ramp**: shadows move toward blue or purple, highlights toward yellow or orange. Never build a ramp by only changing lightness (it looks muddy).
- One accent ramp (gold or red) used only on the subject and the motif.
- Darkest color is a deep blue-violet, not black; the brightest is warm off-white.

## Characters
- Hero 32–48 px tall, head ≈ 1/4 of height (heroic) or 1/3 (younger, softer). Readable silhouette at 1×.
- **Selective outline (selout)**: the outline takes a darker step of the fill color it touches; pure dark outline only on the outer shadow side.
- 3-tone shading per material (shadow, base, light) + 1 highlight pixel cluster on hair or metal. Light from top-left unless the shot's light story says otherwise.
- Faces: 2-px eyes with a 1-px highlight, a 1-px mouth line; expressions through brows (1-px tilt) and eye shape. Map life.mjs channels: `brow → brow pixel y and tilt`, `lids → eye height 2→1→0`, `mouth → mouth row curve`, `breath → torso 1-px rise every cycle`.
- Turnaround: front, 3/4, side, back. Store the sprite as a string-matrix (`sprite()` from pixel.mjs) or a part spec builder (sprites.mjs pattern).

## Animation
- 10–12 fps (`Math.floor(f / 3)`); hold key poses 6–12 frames.
- Walk 6–8 frames; run 6 frames with a 1-px bob; idle 4 frames (breath = 1-px chest/shoulder shift, blink every 2–4 s from life.mjs `blink`).
- Anticipation and follow-through in whole pixels: hair and cloth lag 1 frame behind the body.
- Big actions get a 1-frame smear (stretched silhouette) on the fastest frame.

## Environment
- Layers: sky gradient (dithered bands, 4–6 steps) → far mountains (2–3 colors) → mid terrain with tiles of 16×16 detail → foreground props that frame the shot.
- Detail density highest near the subject; far layers simpler and lighter (atmospheric perspective).
- Tile-based ground but break the grid with hand-placed variants (cracks, grass tufts, stones).

## Lighting
- One key (sun, torch, window) with a colored cast; warm key, cool shadows.
- Rim light: 1-px rim on the side facing a back light (`pixel-light.mjs rim()`).
- Time of day carried by the sky ramp and the shadow hue, not by overlays.

## Composition and camera
- Rule of thirds; the subject's eye-line has room. Horizon at a third, never mid-frame.
- Vertical 9:16: stack sky, subject and ground; use tall props (trees, towers) to fill height.
- Camera: live and re-pixelated in the buffer (parallax 1, see README rule 3). Use `pixel-kit/cam.mjs` `camPath` for dutch rolls of 5–12°, diagonal travel, follow-cams and pulses on hits, at zoom 0.8–3.2. Calm beats use rot 0 with a slow glide, keeping the beat pulses. Eases ≥1.5 s, no fast whips, about 1 setup per 2–3 lines. `px_scale` cuts are still fine for hard shot-size changes. Letterbox bars are optional for "cinematic" beats.
- Before a `scene_morph` window opens, return the camera to the shared seam framing, or the subject doubles.

## FX
- Palette flashes (1–2 frames) on impacts; dust and sparks as 1–2-px sprites; weather as falling pixels on their own layer.
- No bloom, grain or blur. Glow = `glowDot`, or a low-alpha `glowBlob` around the subject only, on a flat background colour. Strong Bayer-dithered discs read as checkered squares.
- Sparkle layer on hero objects: 4-point white crosses (3x3 → 5x5, 6 f on + 8 f fade, 3–8 active), a travelling 3-px glint band every ~40 f, and rim pixels.

## Common failures
- Pillow shading (lighting from the outline inward). Pick a light direction.
- Too many colors from anti-aliasing every edge. Hand AA only on long curves.
- Characters lost against busy tiles: keep a value gap between sprite and ground.
- Skimpy 1-px line-art subjects. Use 2–3-px solid strokes, lit and shadow edges, and a 2–3-px slab on anything that turns.
- Clone backgrounds (every flake or star the same). Use ≥6 shapes, 3 tints, and varied spin, speed and sway.
- Text drawn inside a rolling camera layer goes jagged. Draw callouts and captions screen-space.
- `bloom_flash` / `match_zoom` on dark pixel scenes give grey and pale washes. Use `scene_morph` (18–28 f).

## Engine recipe
`lib: ["pixel-kit/pixel", "pixel-kit/palette", "pixel-kit/parallax", "pixel-kit/pixel-light"]`; draw each layer group with `pixelLayer(ctx, key, fn, {w:270, h:480, scale:4})`; `parallax()` for the far layers; `rim()` on the hero sprite.

## Agent notes
- art-director: pick ramps from `omni-dusk32`, write the turnaround and expression rows into `bible/characters.json` `pixel`.
- storyboard: shot sizes = `px_scale` 4 / 6 / 8; keep one wide establishing shot per location.
- animation-engineer: sprite frames as data; never redraw the hero per shot by hand.
- qa: check palette compliance (`lint-pixel`), whole-pixel motion (no shimmer on pans), hero height constant.
